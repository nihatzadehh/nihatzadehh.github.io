# Nihat Mammadzada — Personal Portfolio

A dark cyber-terminal personal portfolio built with plain HTML5, CSS3, and vanilla JavaScript, hosted on GitHub Pages. It combines modular data and UI scripts with an interactive terminal, project showcase, background audio/visual effects, and a **Firewall Drop** mini-game.

## Features & Sections

- **Home (`data/home.js`):** Profile introduction (`assets/images/profile.jpg`), summary, and quick navigation.
- **About (`data/about.js`):** Background, technical interests, and an interactive gamified quest/resume experience.
- **Projects (`data/projects.js`):** Showcase of hands-on coursework and builds with titles, descriptions, and visuals (`assets/images/project1.jpg`, `assets/images/project2.jpg`, `assets/images/project3.jpg`):
  - **Project 1 — Logic Gates / Circuits:** Built core logic gates (`NOT`, `AND`, `OR`, `XOR`) and transistor-level circuits on a breadboard.
  - **Project 2 — Hour of Code:** Introduced 6th-grade students to AI concepts through a hands-on Microsoft Bug Arena session.
  - **Project 3 — Robotics:** Programmed a LEGO Mindstorms EV3 robot in JavaScript with light sensors and a bang-bang line-following algorithm.
- **Interactive Terminal & Mini-Game (`js/terminal.js`, `js/game.js`, `js/animations.js`, `js/main.js`):** Command-driven navigation, virtual file inspection, animations, background audio (`assets/audio/music.mp3`), and the **Firewall Drop** mini-game with audio/mute controls.

## Project Structure

```text
nihatzadehh.github.io/
├── assets/
│   ├── audio/
│   │   └── music.mp3
│   └── images/
│       ├── .gitkeep
│       ├── profile.jpg
│       ├── project1.jpg
│       ├── project2.jpg
│       └── project3.jpg
├── css/
├── data/
│   ├── about.js
│   ├── home.js
│   └── projects.js
├── js/
│   ├── animations.js
│   ├── game.js
│   ├── main.js
│   └── terminal.js
├── index.html
└── README.md
```

> **Note:** Make sure to remove any leftover Windows Zone.Identifier files (such as `music.mp3:Zone.Identifier`) before committing and pushing to GitHub.

## Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/nihatzadehh/nihatzadehh.github.io.git
   ```
2. Open `index.html` in a browser or run a local static server (such as VS Code **Live Server**).

## Deployment

Hosted as a static site via **GitHub Pages** from the repository branch configured in **Settings → Pages**.

## AI Assistance & Workflow

Developed iteratively using AI coding assistance in VS Code with regular `git add`, `git commit`, and `git push` checkpoints. Exported chat logs are maintained separately for submission.