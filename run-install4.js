const fs = require('fs');
const { spawnSync } = require('child_process');
const projectDir = 'C:\\Users\\ROHITH K\\Downloads\\workspace-33a757a4-40dd-4271-80ed-f70492866dd9 (1)';
const nodeModules = `${projectDir}\\node_modules`;
const lockfile = `${projectDir}\\package-lock.json`;
const nodeDir = 'C:\\Program Files\\nodejs';
const npmCli = `${nodeDir}\\node_modules\\npm\\bin\\npm-cli.js`;

if (fs.existsSync(nodeModules)) {
  console.log('Removing existing node_modules...');
  fs.rmSync(nodeModules, { recursive: true, force: true });
}
if (fs.existsSync(lockfile)) {
  console.log('Removing existing package-lock.json...');
  fs.unlinkSync(lockfile);
}

const env = { ...process.env, PATH: `${nodeDir};${process.env.PATH}` };
console.log('Running npm install via', npmCli);
const result = spawnSync('C:\\Program Files\\nodejs\\node.exe', [npmCli, 'install'], {
  cwd: projectDir,
  stdio: 'inherit',
  env,
});
if (result.error) {
  console.error('spawn error', result.error);
  process.exit(1);
}
console.log('npm install exit code', result.status);
process.exit(result.status || 0);
