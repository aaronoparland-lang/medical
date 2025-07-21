@echo off
echo Starting Frontend Development Server...
cd frontend
echo Current directory: %CD%
echo.
echo Installing dependencies with pnpm...
pnpm install --ignore-scripts
echo.
echo Starting Next.js development server...
pnpm run dev
pause
