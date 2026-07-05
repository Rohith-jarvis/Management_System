const fs = require('fs');
const { spawn } = require('child_process');
const projectDir = 'C:\\Users\\ROHITH K\\Downloads\\workspace-33a757a4-40dd-4271-80ed-f70492866dd9 (1)';
const nodeModules = `${projectDir}\\node_modules`;
const lockfile = `${projectDir}\\package-lock.json`;

if (fs.existsSync(nodeModules)) {
  fs.rmSync(nodeModules, { recursive: true, force: true });
}
if (fs.existsSync(lockfile)) {
  fs.unlinkSync(lockfile);
}

const cmd = 'C:\\Windows\\System32\\cmd.exe';
const args = ['/c', '"C:\\Program Files\\nodejs\\npm.cmd" install'];
const proc = spawn(cmd, args, { cwd: projectDir, stdio: 'inherit' });
proc.on('close', (code) => {
  process.exit(code);
});
proc.on('error', (err) => {
  console.error('spawn error', err);
  process.exit(1);
});
