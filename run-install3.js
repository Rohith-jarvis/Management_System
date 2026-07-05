const fs = require('fs');
const { spawnSync } = require('child_process');
const projectDir = 'C:\\Users\\ROHITH K\\Downloads\\workspace-33a757a4-40dd-4271-80ed-f70492866dd9 (1)';
const nodeModules = `${projectDir}\\node_modules`;
const lockfile = `${projectDir}\\package-lock.json`;
if (fs.existsSync(nodeModules)) {
  fs.rmSync(nodeModules, { recursive: true, force: true });
}
if (fs.existsSync(lockfile)) {
  fs.unlinkSync(lockfile);
}
const npmCli = 'C:\\Program Files\\nodejs\\node_modules\\npm\\bin\\npm-cli.js';
const result = spawnSync('C:\\Program Files\\nodejs\\node.exe', [npmCli, 'install'], {
  cwd: projectDir,
  stdio: 'inherit',
});
if (result.error) {
  console.error('spawn error', result.error);
  process.exit(1);
}
process.exit(result.status || 0);
