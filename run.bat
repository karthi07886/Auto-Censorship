@echo off
echo Setting up and running SafeView AI...

REM Check if node_modules exists, if not install dependencies
if not exist node_modules (
    echo Installing dependencies...
    npm install
) else (
    echo Dependencies already installed.
)

echo Starting development server...
npm run dev
