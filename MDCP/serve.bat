@echo off
setlocal
cd /d "%~dp0.."

echo.
echo   MDCP  --  Markdown Competitive Programming
echo   -------------------------------------------
echo   Serving the repository root:
echo   %CD%
echo.
echo   Site:  http://localhost:8000/MDCP/
echo   Index: http://localhost:8000/MDCP/tree.html
echo.
echo   Press Ctrl+C to stop.
echo.

start "" http://localhost:8000/MDCP/
python -m http.server 8000
