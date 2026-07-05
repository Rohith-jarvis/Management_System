@echo off
cd /d "C:\Users\ROHITH K\Downloads\workspace-33a757a4-40dd-4271-80ed-f70492866dd9 (1)"
if exist node_modules rd /s /q node_modules
if exist package-lock.json del /f package-lock.json
"C:\Program Files\nodejs\npm.cmd" install
