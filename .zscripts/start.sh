#!/bin/sh

set -e

# Get the script directory
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BUILD_DIR="$SCRIPT_DIR"

# Store the PIDs of all child processes
pids=""

# Cleanup function to shut down all services gracefully
cleanup() {
    echo ""
    echo "🛑 Shutting down all services..."
    
    # Send SIGTERM to all child processes
    for pid in $pids; do
        if kill -0 "$pid" 2>/dev/null; then
            service_name=$(ps -p "$pid" -o comm= 2>/dev/null || echo "unknown")
            echo "   Stopping process $pid ($service_name)..."
            kill -TERM "$pid" 2>/dev/null
        fi
    done
    
    # Wait for all processes to exit (up to 5 seconds)
    sleep 1
    for pid in $pids; do
        if kill -0 "$pid" 2>/dev/null; then
            # If it is still running, wait up to 4 seconds
            timeout=4
            while [ $timeout -gt 0 ] && kill -0 "$pid" 2>/dev/null; do
                sleep 1
                timeout=$((timeout - 1))
            done
            # If it is still running, force stop it
            if kill -0 "$pid" 2>/dev/null; then
                echo "   Force stopping process $pid..."
                kill -KILL "$pid" 2>/dev/null
            fi
        fi
    done
    
    echo "✅ All services have been shut down"
    exit 0
}

echo "🚀 Starting all services..."
echo ""

# Switch to the build directory
cd "$BUILD_DIR" || exit 1

ls -lah

DEFAULT_PACKAGED_DB_PATH="/app/db/custom.db"
DEFAULT_PACKAGED_DATABASE_URL="file:$DEFAULT_PACKAGED_DB_PATH"

# Start the Next.js server
if [ -f "./next-service-dist/server.js" ]; then
    echo "🚀 Starting the Next.js server..."
    cd next-service-dist/ || exit 1
    
    # Set environment variables
    export NODE_ENV=production
    export PORT="${PORT:-3000}"
    export HOSTNAME="${HOSTNAME:-0.0.0.0}"
    export DATABASE_URL="${DATABASE_URL:-$DEFAULT_PACKAGED_DATABASE_URL}"

    if [ "$DATABASE_URL" = "$DEFAULT_PACKAGED_DATABASE_URL" ]; then
        if [ ! -f "$DEFAULT_PACKAGED_DB_PATH" ]; then
            echo "❌ Packed database file $DEFAULT_PACKAGED_DB_PATH was not found"
            echo "   To avoid starting the production environment with an empty database, startup has been aborted"
            exit 1
        fi

        echo "🗄️  Using the packaged database: $DEFAULT_PACKAGED_DB_PATH"
    else
        echo "🗄️  Using the externally specified database: $DATABASE_URL"
    fi
    
    # Start Next.js in the background
    bun server.js &
    NEXT_PID=$!
    pids="$NEXT_PID"
    
    # Wait briefly to check whether the process started successfully
    sleep 1
    if ! kill -0 "$NEXT_PID" 2>/dev/null; then
        echo "❌ The Next.js server failed to start"
        exit 1
    else
        echo "✅ The Next.js server has started (PID: $NEXT_PID, Port: $PORT)"
    fi
    
    cd ../
else
    echo "⚠️  Next.js server file was not found: ./next-service-dist/server.js"
fi

# Start mini-services
if [ -f "./mini-services-start.sh" ]; then
    echo "🚀 Starting mini-services..."
    
    # Run the startup script from the root directory so it can handle the mini-services-dist directory
    sh ./mini-services-start.sh &
    MINI_PID=$!
    pids="$pids $MINI_PID"
    
    # Wait briefly to check whether the process started successfully
    sleep 1
    if ! kill -0 "$MINI_PID" 2>/dev/null; then
        echo "⚠️  mini-services may have failed to start, but startup will continue..."
    else
        echo "✅ mini-services started (PID: $MINI_PID)"
    fi
elif [ -d "./mini-services-dist" ]; then
    echo "⚠️  The mini-services startup script was not found, but the directory exists"
else
    echo "ℹ️  mini-services directory does not exist, skipping"
fi

# Start Caddy (if Caddyfile exists)
echo "🚀 Starting Caddy..."

# Run Caddy in the foreground (main process)
echo "✅ Caddy has started (foreground process)"
echo ""
echo "🎉 All services have started!"
echo ""
echo "💡 Press Ctrl+C to stop all services"
echo ""

# Run Caddy as the main process
exec caddy run --config Caddyfile --adapter caddyfile
