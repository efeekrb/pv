// Transforme l'export web en appli installable sur iPhone (PWA)
// Usage : npm run build:web
const fs = require('fs');
const path = require('path');
const out = path.resolve(__dirname, '../../docs');
const base = '/pv/';

let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
html = html
  .replace('<html lang="en">', '<html lang="fr">')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />')
  .replace('</head>', `
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Calo">
<link rel="apple-touch-icon" href="${base}icon.png">
<link rel="manifest" href="${base}manifest.json">
<style>html,body{background:#0B0B12;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}</style>
</head>`);
fs.writeFileSync(path.join(out, 'index.html'), html);

fs.copyFileSync(path.resolve(__dirname, '../assets/icon.png'), path.join(out, 'icon.png'));
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({
  name: 'Calo', short_name: 'Calo', start_url: base, scope: base, display: 'standalone',
  background_color: '#0B0B12', theme_color: '#0B0B12', lang: 'fr',
  icons: [{ src: `${base}icon.png`, sizes: '1024x1024', type: 'image/png', purpose: 'any' }],
}, null, 2));
// GitHub Pages ignore les dossiers qui commencent par "_" sans ce fichier
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('PWA prête dans', out);
