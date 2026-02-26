# Video Jumper

A simple browser-based video player that lets you save and jump to up to 9 timestamps per video using the keyboard.

## How to use

1. Open `index.html` in your browser (Chrome, Edge, or Firefox).
2. Click or drag-and-drop a video file (MP4 or other common formats).
3. **Save a timestamp:** Press **P**, then **1–9** to save the current position to that slot.
4. **Jump:** Press **1–9** to jump to the saved timestamp.
5. Timestamps are stored per video and reload when you open the same file again.

## Controls

| Action | Keys |
|--------|------|
| Save current position to slot 1–9 | **P** then **1–9** |
| Jump to saved position | **1–9** |
| Cancel save mode | **Escape** |

Use **Open another video** to load a different file, or **Clear saved timestamps** to remove all saved slots for the current video.

## Files

- `index.html` – Main page
- `styles.css` – Layout and styling
- `script.js` – Timestamp save/jump and storage logic

No server or install required. Works offline with local video files.
