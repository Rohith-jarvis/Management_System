const fs = require('fs');
const path = require('path');

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

try {
  console.log('Running post-build copy...');
  copyDirSync('.next/static', '.next/standalone/.next/static');
  copyDirSync('public', '.next/standalone/public');
  console.log('Post-build copy completed successfully!');
} catch (err) {
  console.error('Post-build copy failed:', err);
  process.exit(1);
}
