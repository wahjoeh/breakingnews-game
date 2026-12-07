@echo off
title Breaking News - server (tutup jendela ini untuk berhenti)
cd /d "%~dp0"
echo.
echo   BREAKING NEWS: The Investigation
echo   Buka di browser:  http://localhost:8775
echo   (Jangan buka alamat http://[::]:8775 - itu tidak bisa dibuka di Windows.)
echo   Tutup jendela ini untuk menghentikan game.
echo.
start "" http://localhost:8775
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8775 --bind 127.0.0.1
) else (
  py -m http.server 8775 --bind 127.0.0.1
)
pause
