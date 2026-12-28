@echo off
setlocal EnableExtensions
title Glide setup
echo.
echo   Glide - setup
echo   =============
echo   This downloads the official Opensky app, then Glide's Arabic interface,
echo   and puts them together. Nothing else on your computer is touched.
echo.

set "ZIP=%TEMP%\Opensky-0.9.18-win-x64.zip"
set "ASAR=%TEMP%\glide-app.asar"
set "WORK=%LOCALAPPDATA%\Glide"
set "URL=https://github.com/saadkamal/opensky/releases/download/v0.9.18/Opensky-0.9.18-win-x64.zip"
set "ASAR_URL=https://github.com/__OWNER__/__REPO__/releases/latest/download/app.asar"
set "WANT=14486420"

call :findapp
if defined APPDIR (
  echo   Opensky is already here:
  echo   %APPDIR%
  echo   Skipping the download.
  goto getasar
)

echo   [1/4] Downloading Opensky 0.9.18 (about 220 MB, this takes a few minutes)...
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; (New-Object Net.WebClient).DownloadFile('%URL%','%ZIP%')"
if errorlevel 1 goto downloadfail
if not exist "%ZIP%" goto downloadfail

echo   [2/4] Unpacking...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -LiteralPath '%ZIP%' -DestinationPath '%WORK%' -Force"
if errorlevel 1 goto unpackfail

call :findapp
if not defined APPDIR goto unpackfail

:getasar
echo   [3/4] Downloading the Arabic interface...
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; (New-Object Net.WebClient).DownloadFile('%ASAR_URL%','%ASAR%')"
if errorlevel 1 goto asarfail
if not exist "%ASAR%" goto asarfail

echo   [4/4] Putting it in place...
copy /Y "%ASAR%" "%APPDIR%resources\app.asar" >nul
if errorlevel 1 goto copyfail

set "GOT="
for %%A in ("%APPDIR%resources\app.asar") do set "GOT=%%~zA"
if not "%GOT%"=="%WANT%" goto copyfail
if not exist "%APPDIR%Opensky.exe" goto copyfail

echo   Creating the Glide shortcut on your Desktop...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $d 'Glide.lnk')); $s.TargetPath='%APPDIR%Opensky.exe'; $s.WorkingDirectory='%APPDIR%'; $s.IconLocation='%APPDIR%Opensky.exe'; $s.Save()"

echo.
echo   Done. Starting Glide...
start "" "%APPDIR%Opensky.exe"
echo.
echo   Next time, open the "Glide" shortcut on your Desktop.
echo   If Windows shows a SmartScreen warning: More info -^> Run anyway.
echo.
pause
exit /b 0

:findapp
rem The folder that holds both Opensky.exe and resources\app.asar is the app folder.
set "APPDIR="
if not exist "%WORK%" goto :eof
for /r "%WORK%" %%F in (Opensky.exe) do (
  if not defined APPDIR if exist "%%~dpFresources\app.asar" set "APPDIR=%%~dpF"
)
goto :eof

:downloadfail
echo   [!] The Opensky download failed. Check your internet connection and run this again.
echo.
pause
exit /b 1

:unpackfail
echo   [!] Opensky.exe was not found after unpacking. Delete this folder and run this again:
echo       %WORK%
echo.
pause
exit /b 1

:asarfail
echo   [!] Could not download the Arabic interface from GitHub. Check your internet
echo       connection and run this again.
echo.
pause
exit /b 1

:copyfail
echo   [!] Could not replace the interface file. Close Glide if it is running, then
echo   run this again.
echo.
pause
exit /b 1
