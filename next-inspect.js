const fs = require('fs');
const path = require('path');
const projectDir = path.resolve(__dirname);
const nextDir = path.join(projectDir, 'node_modules', 'next');
const binDir = path.join(projectDir, 'node_modules', '.bin');
console.log('projectDir:', projectDir);
console.log('nextDirExists:', fs.existsSync(nextDir));
console.log('nextPackageJsonExists:', fs.existsSync(path.join(nextDir,'package.json')));
if (fs.existsSync(path.join(nextDir,'package.json'))) {
  const pkg = JSON.parse(fs.readFileSync(path.join(nextDir,'package.json'), 'utf8'));
  console.log('next package name:', pkg.name);
  console.log('next package version:', pkg.version);
  console.log('next package bin:', pkg.bin);
  console.log('next package main:', pkg.main);
}
console.log('.bin exists:', fs.existsSync(binDir));
if (fs.existsSync(binDir)) {
  const files = fs.readdirSync(binDir).sort();
  console.log('.bin files:', files.join(', '));
}
const distDir = path.join(nextDir, 'dist');
console.log('next dist exists:', fs.existsSync(distDir));
if (fs.existsSync(distDir)) {
  const entries = fs.readdirSync(distDir).sort();
  console.log('next dist entries:', entries.slice(0, 40).join(', '));
  const cliPath = path.join(distDir, 'cli', 'next');
  const binPath = path.join(distDir, 'bin', 'next');
  console.log('next dist cli exists:', fs.existsSync(cliPath), cliPath);
  console.log('next dist bin exists:', fs.existsSync(binPath), binPath);
}
