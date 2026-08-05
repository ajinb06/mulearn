# μLearn SBC Interactive Campus Village 🎮✨

An interactive 16-bit pixel-art web experience built for **μLearn Sree Buddha College of Engineering (SBC)**. Explore the campus village, talk to lead developer mentors, experience Web Dev & Game Dev Learning Circle mini-games, or fast-track directly to official WhatsApp communities!

---

## 🌟 Key Features

- **📍 Interactive 16-Bit Campus Village**: Walk around a top-down pixel village with wooden hanging signposts and floating contextual interaction prompts (`[E] Press E to Enter`).
- **💬 Stardew Valley / Pokémon Style Dialogue System**: RPG typewriter dialogue box with dynamic 16-bit pixel mentor portraits and retro sound effects.
- **🌐 Web Dev LC Pac-Man Cyber Maze**: Collect 30 HTML/CSS/JS tech packages while dodging authentic AI ghosts (Blinky Chaser, Pinky Interceptor, Clyde Flanker) with endless mode continue choice.
- **🎮 Game Dev LC 2D Platformer**: Celeste/Mario style 2D platformer with parallax mountain background scrolling, moving platforms, animated spinning gold coins, jump/land dust particles, and pickup sparkles.
- **⚡ Fast-Track LC Links**: Jump straight into the official μLearn SBC Web Dev LC & Game Dev LC WhatsApp groups at any time.
- **🎵 Retro 8-Bit Web Audio Synth**: Procedural SFX and ambient background music without external asset dependencies.
- **📺 CRT Scanline Toggle**: Retro CRT monitor filter overlay with audio and setting controls.

---

## 🛠️ Technology Stack

- **Core**: HTML5, Vanilla JavaScript (ES6+), HTML5 Canvas 2D Engine
- **Styling**: Vanilla CSS3 (Custom 16-bit Design System with CSS variables)
- **Audio**: Web Audio API (Procedural synth SFX & ambient music loop)
- **Deployment**: Live local HTTP server & GitHub Pages compatible

---

## 🚀 How to Run Locally

### Prerequisites
- Any modern browser (Chrome, Firefox, Edge, Safari)
- Python (optional, for local HTTP server)

### Steps

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/ajinb06/mulearn.git
   cd mulearn
   ```

2. **Serve the Project**:
   Using Python:
   ```bash
   python -m http.server 8080
   ```
   Or using Node `npx`:
   ```bash
   npx serve .
   ```
   Or simply open `index.html` directly in your web browser!

3. **Open in Browser**:
   Navigate to `http://localhost:8080`.

---

## 📂 Project Architecture

```
mulearn/
├── assets/
│   └── images/          # 16:9 pixel-art backgrounds & portraits
├── js/
│   ├── app.js           # Main application state & screen router
│   ├── audio.js         # Web Audio API synthesizer (SFX & BGM)
│   ├── dialogue.js      # RPG typewriter dialogue & canvas avatar
│   ├── gameDevGame.js   # 2D Celeste/Mario style platformer engine
│   ├── hub.js           # Village top-down RPG engine & particles
│   ├── input.js         # Frame-accurate keyboard & touch manager
│   ├── sprites.js       # 16-bit pixel sprite & particle renderers
│   └── webGame.js       # Authentic Pac-Man Ghost AI maze game
├── index.html           # Main HTML structure & pixel modals
├── style.css            # Unified 16-bit indie game design system
└── README.md            # Repository documentation
```

---

## 🤝 Learning Circles

- **🌐 Web Development LC**: Learn HTML, CSS, JavaScript, React, Next.js & Web APIs!
- **🎮 Game Development LC**: Learn Unity, C#, Pygame, Godot & Pixel Art Design!

---

## ⭐ Credits & Acknowledgments

Built with ❤️ for **μLearn Sree Buddha College of Engineering (SBC)**.
Special thanks to the μLearn SBC Web Dev & Game Dev Learning Circle teams!
