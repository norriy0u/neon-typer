# ⌨️ Neon Typer — Reactive Typing Experience
**VishwaNova 2026 · National Level Weboreel AI Hackathon**

> Every keystroke lights up the night. A typing experience that turns your keyboard into a neon light show.

## ✨ Features
- 🌈 **Per-Key Neon Glow:** Each keystroke fires a randomized neon burst — color shifts through the spectrum based on typing rhythm and WPM speed, rendered live via CSS `box-shadow` layering and `filter: hue-rotate()`.
- ⚡ **Reactive Waveform Display:** A live HTML5 Canvas oscilloscope pulses with every keypress using the Web Audio API's `AnalyserNode`, creating a real-time audio-reactive waveform synced to typing sound effects.
- 🎵 **Synthesized Key Sounds:** Every character generates a unique pitch via `OscillatorNode` tuned to a pentatonic scale — fast typists accidentally compose melodies.
- 💀 **Ghost Mode:** A shadowed ghost cursor trails 3 seconds behind your actual cursor, recreating your past keystrokes as a haunting echo on screen.
- 🏆 **WPM Live Counter:** Real-time words-per-minute tracker displayed as an animated neon speedometer dial drawn entirely in Canvas.

## 🛠️ Tech Stack
- **HTML5** — Textarea input capture, Canvas rendering layer.
- **Vanilla CSS3** — Neon glow via layered `box-shadow`, `@keyframes` flicker, dark theme variables.
- **Vanilla JavaScript** — Input event listeners, WPM calculation, character color mapping logic.
- **Web Audio API** — `OscillatorNode` + `GainNode` for synthesized per-key tones, `AnalyserNode` for Canvas waveform.

## 📸 Try It Out
Double-click `index.html` in any modern browser. No installs, no build steps, no dependencies.

---
Built with ❤️ for VishwaNova 2026
