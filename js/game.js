"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const openButton = document.querySelector("[data-open-game]");
  const layer = document.querySelector("[data-firewall-drop-layer]");
  const hud = document.querySelector("[data-firewall-drop-hud]");
  const stopButton = document.querySelector("[data-game-stop]");
  const muteButton = document.querySelector("[data-game-mute]");
  const musicButton = document.querySelector("[data-game-music]");
  const playAgainButton = document.querySelector("[data-game-play-again]");
  const exitButton = document.querySelector("[data-game-exit]");
  const scoreElement = document.querySelector("[data-game-score]");
  const highElement = document.querySelector("[data-game-high]");
  const gameOverPanel = document.querySelector("[data-game-over]");
  const reasonElement = document.querySelector("[data-game-reason]");
  const finalScoreElement = document.querySelector("[data-game-final-score]");
  const finalHighElement = document.querySelector("[data-game-final-high]");
  const actionsElement = document.querySelector("[data-game-actions]");
  const newRecordElement = document.querySelector("[data-game-new-record]");

  if (
    !openButton ||
    !layer ||
    !hud ||
    !stopButton ||
    !muteButton ||
    !musicButton ||
    !playAgainButton ||
    !exitButton ||
    !scoreElement ||
    !highElement ||
    !gameOverPanel ||
    !reasonElement ||
    !finalScoreElement ||
    !finalHighElement ||
    !actionsElement ||
    !newRecordElement
  ) {
    return;
  }

  const LEGITIMATE_PACKETS = [
    "HTTPS :443",
    "SSH_KEY :22",
    "DNS_QUERY :53",
    "TLS_1.3_ACK",
    "NTP_SYNC :123",
    "ICMP_ECHO",
    "BGP_ROUTE",
    "SMTP_TLS :587",
    "OAUTH_TOKEN",
    "DHCP_ACK",
    "QUIC :443",
    "SFTP :22",
  ];

  const MALICIOUS_PACKETS = [
    "SQL_INJECTION",
    "SYN_FLOOD",
    "XSS_PAYLOAD",
    "REVERSE_SHELL",
    "ARP_SPOOF",
    "NMAP_SYN_SCAN",
    "RANSOM_DROP",
    "MITM_RELAY",
    "DIR_TRAVERSAL",
    "SSH_BRUTEFORCE",
    "DNS_TUNNEL",
    "LFI_EXPLOIT",
  ];

  const PACKET_COLORS = [
    "#38bdf8",
    "#34d399",
    "#f59e0b",
    "#a855f7",
    "#fb7185",
    "#818cf8",
    "#84cc16",
    "#22d3ee",
  ];

  const STORAGE_KEY = "firewall-drop-high-score";
  const MUTE_KEY = "firewall-drop-muted";
  const MUSIC_MUTE_KEY = "firewall-drop-music-muted";
  let score = 0;
  let successfulActions = 0;
  let highScore = readHighScore();
  let running = false;
  let muted = localStorage.getItem(MUTE_KEY) === "true";
  let musicMuted = localStorage.getItem(MUSIC_MUTE_KEY) === "true";
  let frameId = 0;
  let spawnTimer = 0;
  let bannerTimer = 0;
  let lastFrameTime = 0;
  let packets = [];
  let audioContext = null;
  const backgroundMusic = new Audio("assets/audio/music.mp3");
  backgroundMusic.loop = true;
  backgroundMusic.preload = "auto";
  backgroundMusic.volume = 0.28;

  updateHud();
  updateMuteButton();
  updateMusicMuteButton();

  function readHighScore() {
    const saved = Number.parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  }

  function updateHud() {
    scoreElement.textContent = String(score);
    highElement.textContent = String(highScore);
  }

  function updateMuteButton() {
    muteButton.textContent = muted ? "Muted" : "Sound";
    muteButton.setAttribute("aria-pressed", String(muted));
    muteButton.setAttribute("aria-label", muted ? "Unmute game sounds" : "Mute game sounds");
  }

  function updateMusicMuteButton() {
    musicButton.textContent = musicMuted ? "Music Off" : "Music";
    musicButton.setAttribute("aria-pressed", String(musicMuted));
    musicButton.setAttribute("aria-label", musicMuted ? "Unmute background music" : "Mute background music");
  }

  function getAudioContext() {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioContext = new AudioContextClass();
      }
    }

    if (audioContext && audioContext.state === "suspended") {
      audioContext.resume();
    }
    return audioContext;
  }

  function startMusic() {
    if (musicMuted || !running) return;
    if (backgroundMusic.ended) {
      backgroundMusic.currentTime = 0;
    }
    backgroundMusic.play().catch(() => {});
  }

  function stopMusic() {
    backgroundMusic.pause();
  }

  function playDropSound() {
    if (muted) return;
    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(680, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(920, context.currentTime + 0.055);
    gain.gain.setValueAtTime(0.04, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.07);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.075);
  }

  function playPassSound() {
    if (muted) return;
    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(440, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(520, context.currentTime + 0.09);
    gain.gain.setValueAtTime(0.025, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.125);
  }

  function playErrorSound() {
    if (muted) return;
    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(170, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(65, context.currentTime + 0.38);
    gain.gain.setValueAtTime(0.065, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.42);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.43);
  }

  function removePacket(packet) {
    const index = packets.indexOf(packet);
    if (index !== -1) {
      packets.splice(index, 1);
    }
    packet.element.remove();
  }

  function clearPackets() {
    packets.forEach((packet) => packet.element.remove());
    packets = [];
  }

  function spawnPacket() {
    if (!running) return;

    const malicious = Math.random() < 0.48;
    const pool = malicious ? MALICIOUS_PACKETS : LEGITIMATE_PACKETS;
    const name = pool[Math.floor(Math.random() * pool.length)];
    const element = document.createElement("button");
    const tilt = (Math.random() * 28 - 14).toFixed(1);
    const color = PACKET_COLORS[Math.floor(Math.random() * PACKET_COLORS.length)];

    element.type = "button";
    element.className = "packet-chip";
    element.setAttribute("aria-label", `${name} network packet`);
    element.style.setProperty("--packet-tilt", `${tilt}deg`);
    element.style.setProperty("--packet-color", color);
    element.innerHTML =
      `<span class="packet-header">NET_PACKET</span>` +
      `<span class="packet-name">${name}</span>`;

    const packetWidth = Math.min(190, Math.max(118, element.offsetWidth || 150));
    const maxX = Math.max(8, window.innerWidth - packetWidth - 8);
    const x = 8 + Math.random() * (maxX - 8);
    const y = -58;

    element.style.left = `${x}px`;
    element.style.top = `${y}px`;

    const packet = {
      malicious,
      name,
      element,
      x,
      y,
      scatterDirection: Math.random() < 0.5 ? -1 : 1,
    };

    element.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!running) return;

      if (!packet.malicious) {
        endGame(`False positive: ${packet.name} is legitimate traffic.`);
        return;
      }

      score += 1;
      successfulActions += 1;
      playDropSound();
      element.classList.add("is-dropped");
      element.style.setProperty("--packet-tilt", `${tilt + packet.scatterDirection * 18}deg`);
      updateHud();
      window.setTimeout(() => removePacket(packet), 340);
    });

    layer.append(element);
    packets.push(packet);
  }

  function gameLoop(timestamp) {
    if (!running) return;

    if (!lastFrameTime) lastFrameTime = timestamp;
    const deltaSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.034);
    lastFrameTime = timestamp;

    const speed = Math.min(72 + score * 2.1, 210);

    packets.slice().forEach((packet) => {
      if (packet.element.classList.contains("is-dropped")) return;

      packet.y += speed * deltaSeconds;
      packet.element.style.top = `${packet.y}px`;

      if (packet.y + packet.element.offsetHeight >= window.innerHeight) {
        if (packet.malicious) {
          endGame(`Malicious packet breached the bottom edge: ${packet.name}.`);
          return;
        }

        score += 1;
        successfulActions += 1;
        playPassSound();
        removePacket(packet);
        updateHud();
      }
    });

    if (running) {
      frameId = window.requestAnimationFrame(gameLoop);
    }
  }

  function scheduleSpawn() {
    if (!running) return;

    const interval = Math.max(430, 1180 - score * 11);
    spawnTimer = window.setTimeout(() => {
      spawnPacket();
      scheduleSpawn();
    }, interval);
  }

  function showStartBanner() {
    window.clearTimeout(bannerTimer);
    document.querySelector("[data-game-start-banner]")?.remove();

    const banner = document.createElement("div");
    banner.className = "firewall-start-banner";
    banner.dataset.gameStartBanner = "";
    banner.setAttribute("role", "status");
    banner.textContent = "DROP MALICIOUS PACKETS";
    document.body.append(banner);

    bannerTimer = window.setTimeout(() => {
      banner.classList.add("is-fading");
      window.setTimeout(() => banner.remove(), 320);
    }, 2000);
  }

  function startGame() {
    window.clearTimeout(spawnTimer);
    if (frameId) window.cancelAnimationFrame(frameId);
    clearPackets();

    score = 0;
    successfulActions = 0;
    running = true;
    lastFrameTime = 0;
    gameOverPanel.hidden = true;
    hud.hidden = false;
    layer.hidden = false;
    document.documentElement.classList.add("firewall-game-active");
    updateHud();
    getAudioContext();
    showStartBanner();
    startMusic();

    frameId = window.requestAnimationFrame(gameLoop);
    scheduleSpawn();
  }

  function endGame(reason) {
    if (!running) return;

    running = false;
    window.clearTimeout(spawnTimer);
    stopMusic();
    if (frameId) window.cancelAnimationFrame(frameId);
    playErrorSound();

    const oldHighScore = readHighScore();
    const newRecord = score > oldHighScore;
    if (newRecord) {
      highScore = score;
      localStorage.setItem(STORAGE_KEY, String(highScore));
    } else {
      highScore = oldHighScore;
    }

    updateHud();
    reasonElement.textContent = reason;
    finalScoreElement.textContent = String(score);
    finalHighElement.textContent = String(highScore);
    actionsElement.textContent = String(successfulActions);
    newRecordElement.hidden = !newRecord;
    hud.hidden = true;
    gameOverPanel.hidden = false;
  }

  function stopGame() {
    running = false;
    window.clearTimeout(spawnTimer);
    stopMusic();
    window.clearTimeout(bannerTimer);
    document.querySelector("[data-game-start-banner]")?.remove();
    if (frameId) window.cancelAnimationFrame(frameId);
    clearPackets();
    gameOverPanel.hidden = true;
    hud.hidden = false;
    layer.hidden = true;
    document.documentElement.classList.remove("firewall-game-active");
  }

  openButton.addEventListener("click", startGame);
  stopButton.addEventListener("click", stopGame);
  exitButton.addEventListener("click", stopGame);
  playAgainButton.addEventListener("click", startGame);

  muteButton.addEventListener("click", () => {
    muted = !muted;
    localStorage.setItem(MUTE_KEY, String(muted));
    updateMuteButton();
  });

  musicButton.addEventListener("click", () => {
    musicMuted = !musicMuted;
    localStorage.setItem(MUSIC_MUTE_KEY, String(musicMuted));
    updateMusicMuteButton();
    if (musicMuted) {
      stopMusic();
    } else if (running) {
      startMusic();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !layer.hidden) {
      stopGame();
    }
  });
});
