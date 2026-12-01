#!/bin/bash
cd "$(dirname "$0")"
echo "Setting up the KRD Ventures site..."
echo ""

if ! command -v node &> /dev/null; then
  echo "Node.js isn't installed."
  echo "Opening nodejs.org so you can download it — install it, then double-click this file again."
  open "https://nodejs.org"
  read -p "Press Enter to exit..."
  exit 1
fi

echo "Installing dependencies (this can take a minute)..."
npm install

echo ""
echo "================================================================"
echo "  Starting the site. Once you see \"Ready\" below, open:"
echo "      http://localhost:3000"
echo "  in your browser."
echo ""
echo "  Leave this window open while you're previewing the site."
echo "  Press Control+C here to stop the server when you're done."
echo "================================================================"
echo ""
npm run dev
