# FanAFK Bilibili Downloader

A Chrome extension that lists available Bilibili video streams on the current video page and downloads user-selected files for authorized personal archiving.

## Features

- Lists available streams for the current Bilibili video page
- Supports MP4 downloads when available
- Supports DASH downloads as separate video and audio files
- Shows download progress on the selected button
- Explains when DASH files need to be combined in editing software
- Runs locally in the user's browser

## Intended Use

Use this extension only for videos you own, have permission to save, or are otherwise allowed to archive. It does not bypass DRM, paid access, or account restrictions.

## Local Installation

1. Download or clone this repository.
2. Open `chrome://extensions/`.
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the `extension` folder.

## Chrome Web Store Package

The store upload package is prepared at:

`release/FanAFK-Bilibili-Downloader-store-package.zip`

Store listing and review materials are in `release/`.

## Development

Run tests:

```powershell
npm.cmd test
```

Validate extension JavaScript:

```powershell
node --check extension/background.js
node --check extension/contentScript.js
node --check extension/pageFetcher.js
node --check extension/popup.js
```

## Privacy

See `release/privacy-policy.md`.
