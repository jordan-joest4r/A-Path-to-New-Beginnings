# A Path to New Beginnings

A small, romantic static website with a welcome scene, animated letter opening, and parchment-style note.

## Background image

The home scene uses `sunset-background.jpg` in the repository root. The photo is tinted for readable text.

## Music

The welcome-envelope click starts the background song with a gradual fade-in. To enable it, add an audio file you have the right to use named `lovers-rock.mp3` to the repository root. Browsers require a user gesture before playing sound, so playback starts from the envelope click. If the file is absent, the page displays a reminder.

## Pages and interaction

- `index.html` — welcome scene and letter/next-chapter transitions.
- `letter.html` — an earlier standalone letter page; the current envelope interaction reveals the letter scene in `index.html` so the opening animation and music can continue without a page reload.
- `styles.css` — styling, envelope animation, parchment texture, and ribbon.
- `script.js` — transitions, history navigation, and fade-in audio.

The letter text and next-chapter screen are placeholders and can be replaced when the final message is ready. This is plain HTML, CSS, and JavaScript and can be deployed with GitHub Pages from the repository root.
