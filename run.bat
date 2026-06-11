@echo off
echo.
echo ╔════════════════════════════════════════╗
echo ║    Grand Vista Hotel System            ║
echo ╚════════════════════════════════════════╝
echo.

set SRC_DIR=src\main\java
set OUT_DIR=out
set JAR_NAME=hotel-server.jar
set MAIN_CLASS=com.hotel.HotelServer
set PORT=8080

if "%1" neq "" set PORT=%1

echo Cleaning build directory...
if exist %OUT_DIR% rmdir /s /q %OUT_DIR%
mkdir %OUT_DIR%

echo Compiling Java sources...
dir /s /b %SRC_DIR%\*.java > sources.txt
javac -d %OUT_DIR% @sources.txt

if errorlevel 1 (
  echo Compilation failed!
  pause
  exit /b 1
)

echo Creating executable JAR...
echo Main-Class: %MAIN_CLASS% > manifest.txt
jar cfm %JAR_NAME% manifest.txt -C %OUT_DIR% .

if not exist data mkdir data

echo Starting server on port %PORT%...
echo Open http://localhost:%PORT% in your browser
echo.
java -jar %JAR_NAME% %PORT%
pause
