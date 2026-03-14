// generate-qr.js
// Skrypt do generowania QR kodu dla paczki release

const fs = require('fs');
const path = require('path');

const distDir = './dist';
const files = fs.readdirSync(distDir);
const zabFile = files.find(f => f.endsWith('.zab'));

if (!zabFile) {
  console.error('Nie znaleziono pliku .zab w katalogu dist/');
  process.exit(1);
}

const zabPath = path.join(distDir, zabFile);
const zabData = fs.readFileSync(zabPath);
const base64Data = zabData.toString('base64');

// URL format używany przez Zepp App
const qrUrl = `https://zepp-app.com/install?data=${base64Data.substring(0, 100)}...`;

console.log('Plik:', zabFile);
console.log('Rozmiar:', zabData.length, 'bajtów');
console.log('\nAby zainstalować:');
console.log('1. Użyj: npx @zeppos/zeus-cli install --release');
console.log('2. Lub prześlij plik .zab na telefon i otwórz go w Zepp App');
console.log('3. Lub użyj ADB: adb install', zabFile);
