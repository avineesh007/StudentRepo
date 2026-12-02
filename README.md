# Yogita Poetry

A simple, private, mobile-first poetry studio designed to be added to an iPhone Home Screen.

## Features
- Write or paste Hindi, English, or Urdu poems.
- Five background themes.
- Font size and alignment controls.
- Permanent handwritten-style signature: **Yogita**.
- Poems are stored in the browser's local storage on this device.
- Offline app shell using a service worker.

## Run locally
Serve this folder over HTTPS (or localhost). A static host such as GitHub Pages, Netlify, or Cloudflare Pages works.

## Install on iPhone
1. Publish the contents of this folder to a private HTTPS website.
2. Open the website in Safari on your iPhone.
3. Tap Share → Add to Home Screen → Add.
4. Launch Yogita Poetry from the Home Screen.

## Privacy
Poem text is stored in local browser storage. There is no account, database, analytics, or upload endpoint. If Safari website data is cleared, locally saved poems may be erased. Keep a separate backup of poems you do not want to lose.

## Image export note
The current export flow opens a print-ready 4:5 page. In the print sheet, use the iPhone share/save options where available. A future iteration can replace this with a dedicated PNG renderer for one-tap saving.
