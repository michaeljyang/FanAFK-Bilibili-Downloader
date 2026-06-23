# Chrome Web Store Listing

## Extension name

FanAFK Bilibili Downloader

## Short description

List available Bilibili video streams and save authorized content from the current video page.

## Detailed description

FanAFK Bilibili Downloader helps users archive Bilibili videos they are allowed to save. Open a Bilibili video page, click the extension, choose an available stream, and download the file.

Features:

- Lists stream options returned for the current Bilibili video page
- Supports single-file MP4 streams when available
- Supports DASH streams as separate video and audio files
- Shows download progress on the selected button
- Explains when DASH video/audio files need to be combined in editing software
- Uses the user's current Bilibili browser session locally

This extension is intended for personal archiving of content the user owns, has permission to save, or is otherwise allowed to download. It does not bypass paid access, DRM, or account restrictions.

## Category

Productivity

## Language

English

## Single purpose

The extension lists and downloads available media streams from the current Bilibili video page for authorized personal archiving.

## Support URL

Use a GitHub repository, personal site, or email address here before publishing.

## Privacy policy URL

Use the hosted privacy policy URL here before publishing. A draft is in `release/privacy-policy.md`.

## Review notes

This extension only runs on Bilibili video pages. To test it:

1. Install the extension.
2. Sign in to a Bilibili account in Chrome.
3. Open a public Bilibili video page.
4. Click the extension action.
5. Confirm stream options appear.
6. Click an MP4 stream's Download button.
7. Confirm the button shows progress and Chrome starts saving the file.

For DASH entries, the extension downloads video and audio separately and displays a note that users can combine them in editing software.

## Permission justifications

- `activeTab`: Reads the currently active Bilibili video tab when the user opens the extension.
- `downloads`: Saves selected media files through Chrome's download system.
- `scripting`: Injects a content script fallback when the Bilibili tab was opened before the extension loaded.
- `declarativeNetRequestWithHostAccess`: Adds a Bilibili video page Referer header for media host requests when needed.
- `https://*.bilibili.com/*`: Reads video metadata and available stream URLs for the active Bilibili video page.
- `https://*.bilivideo.com/*`: Downloads selected media stream files returned by Bilibili.

## Data usage disclosure

- The extension does not collect, sell, transmit, or share user data with any external server controlled by the developer.
- The extension processes the current Bilibili page URL, video metadata, and media URLs locally in the browser.
- Downloads are initiated only after the user clicks a Download button.
- The extension does not read browser cookies directly, passwords, payment information, browsing history, or user files.
