# N64 Zelda Instrument Studio

A zero-dependency, browser-based N64 Ocarina & Majora's Mask instrument simulator.

## Files Included
- `index.html` — Main layout, controller deck, staff canvas, and melody book UI.
- `styles.css` — Responsive, multi-touch friendly dark theme styling.
- `songs.js` — Base note frequencies and the two-tab Melody Book (Zelda Franchise & Meme/Pop songs).
- `audio-engine.js` — Web Audio API synthesizer supporting Ocarina, Deku Pipes, Goron Drums, and Zora Guitar with 10-second sustain.
- `app.js` — Multi-touch pointer bindings, keyboard controls, Web Gamepad API polling, musical staff renderer, and 3DS/Switch 2 microphone modes.

## How to Run
1. Unzip this folder anywhere on your computer.
2. Double-click `index.html` to open it in Chrome, Edge, Safari, or Firefox.
3. To host it online with a shareable `https://` URL (required by browsers for microphone access), drag the unzipped folder onto **Netlify Drop** or **GitHub Pages**.
