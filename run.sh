#!/bin/bash
# ══════════════════════════════════════════════════
#  Grand Vista Hotel — Build & Run Script
# ══════════════════════════════════════════════════
set -e

echo ""
echo "╔════════════════════════════════════════╗"
echo "║    🏨 Grand Vista Hotel System         ║"
echo "╚════════════════════════════════════════╝"
echo ""

SRC_DIR="src/main/java"
OUT_DIR="out"
JAR_NAME="hotel-server.jar"
MAIN_CLASS="com.hotel.HotelServer"
PORT=${1:-8080}

# Find javac
if command -v javac &>/dev/null; then
  JAVAC="javac"
elif java -m jdk.compiler/com.sun.tools.javac.Main -version &>/dev/null 2>&1; then
  JAVAC="java -m jdk.compiler/com.sun.tools.javac.Main"
else
  echo "ERROR: javac not found. Please install a JDK (not just JRE)."
  echo "  Ubuntu/Debian: sudo apt install default-jdk"
  echo "  macOS:         brew install openjdk"
  exit 1
fi

echo "► Java compiler: $JAVAC"
echo "► Cleaning build..."
rm -rf "$OUT_DIR" && mkdir -p "$OUT_DIR"

echo "► Compiling..."
find "$SRC_DIR" -name "*.java" > /tmp/hotel_sources.txt
$JAVAC -d "$OUT_DIR" @/tmp/hotel_sources.txt
echo "✔ Compiled successfully"

echo "► Creating JAR..."
echo "Main-Class: $MAIN_CLASS" > /tmp/manifest.txt
jar cfm "$JAR_NAME" /tmp/manifest.txt -C "$OUT_DIR" .
echo "✔ Created $JAR_NAME"

mkdir -p data
echo ""
echo "► Starting on port $PORT → http://localhost:$PORT"
echo ""
java -jar "$JAR_NAME" "$PORT"
