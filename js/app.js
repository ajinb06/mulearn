/* ==========================================================================
   μLearn SBC Main Application State & Navigation Manager
   Handles screens, screen transitions, audio hover SFX & background music
   ========================================================================== */

class App {
  constructor() {
    this.currentScreen = 'landing';
    this.currentGame = null; // 'web' or 'gamedev'
    this.score = 0;
    
    // Scene Instances
    this.hub = new CampusHub('canvas-hub');
    this.webGame = new WebDevPacman('canvas-web-game');
    this.gameDevGame = new GameDevPlatformer('canvas-gamedev-game');
    
    // WhatsApp Group Victory Links (Shared by User)
    this.lcLinks = {
      web: 'https://chat.whatsapp.com/J2fqOYilysZLP1DpY0TiMS?s=cl&p=a&ilr=1',
      gamedev: 'https://chat.whatsapp.com/Gh5WxnxYGYn5kWg5GZt19r?s=cl&p=a&ilr=1'
    };

    this.pendingWebScore = 0;

    this.initUI();
    this.initAudioTriggers();
    this.initGlobalInput();

    // Show initial landing screen
    this.showScreen('landing');
  }

  initAudioTriggers() {
    // Attach Hover & Click SFX to all interactive buttons
    const interactiveButtons = document.querySelectorAll('button, .pixel-btn-indie, .pixel-btn-icon, .pixel-btn-small');
    interactiveButtons.forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        if (window.soundEngine) window.soundEngine.playHover();
      });
      btn.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playClick();
      });
    });
  }

  initGlobalInput() {
    window.addEventListener('keydown', (e) => {
      if (this.currentScreen === 'intro') {
        if (e.key === 'Enter' || e.key === ' ') {
          window.dialogueEngine.next();
        }
      }
    });
  }

  initUI() {
    // 1. Landing Screen Buttons
    const btnStart = document.getElementById('btn-start-game');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        if (window.soundEngine) {
          window.soundEngine.init();
          window.soundEngine.startBGM();
        }
        this.startIntroDialogue();
      });
    }

    const btnFastTrack = document.getElementById('btn-fast-track');
    if (btnFastTrack) {
      btnFastTrack.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.init();
        this.openQuickLinksModal();
      });
    }

    const btnCloseQuickFooter = document.getElementById('btn-close-quick-footer');
    if (btnCloseQuickFooter) btnCloseQuickFooter.addEventListener('click', () => this.hideModal('overlay-quick-links'));

    // 2. Intro Dialogue Buttons
    const btnDialogueNext = document.getElementById('btn-dialogue-next');
    if (btnDialogueNext) {
      btnDialogueNext.addEventListener('click', () => {
        window.dialogueEngine.next();
      });
    }

    const btnDialogueSkip = document.getElementById('btn-dialogue-skip');
    if (btnDialogueSkip) {
      btnDialogueSkip.addEventListener('click', () => {
        window.dialogueEngine.stop();
        this.showScreen('hub');
      });
    }

    // 3. Web Dev Tutorial Overlay Buttons
    const btnStartWeb = document.getElementById('btn-start-web-game');
    if (btnStartWeb) {
      btnStartWeb.addEventListener('click', () => {
        this.hideModal('overlay-web-tutorial');
        this.startWebGame();
      });
    }

    const btnSkipWebTut = document.getElementById('btn-skip-web-tutorial');
    if (btnSkipWebTut) {
      btnSkipWebTut.addEventListener('click', () => {
        this.hideModal('overlay-web-tutorial');
        this.showVictoryOverlay('web', 500);
      });
    }

    const btnBackWeb = document.getElementById('btn-back-hub-web');
    if (btnBackWeb) {
      btnBackWeb.addEventListener('click', () => {
        this.hideModal('overlay-web-tutorial');
        this.showScreen('hub');
      });
    }

    // 3A. Web Dev Pac-Man Continue Choice Prompt Modal Buttons
    const btnWebContinueKeep = document.getElementById('btn-web-continue-keep');
    if (btnWebContinueKeep) {
      btnWebContinueKeep.addEventListener('click', () => {
        this.hideModal('overlay-web-continue');
        this.webGame.continueEndless();
      });
    }

    const btnWebContinueVictory = document.getElementById('btn-web-continue-victory');
    if (btnWebContinueVictory) {
      btnWebContinueVictory.addEventListener('click', () => {
        this.hideModal('overlay-web-continue');
        this.showVictoryOverlay('web', this.pendingWebScore);
      });
    }

    // 4. Game Dev Tutorial Overlay Buttons
    const btnStartGameDev = document.getElementById('btn-start-gamedev-game');
    if (btnStartGameDev) {
      btnStartGameDev.addEventListener('click', () => {
        this.hideModal('overlay-gamedev-tutorial');
        this.startGameDevGame();
      });
    }

    const btnSkipGameDevTut = document.getElementById('btn-skip-gamedev-tutorial');
    if (btnSkipGameDevTut) {
      btnSkipGameDevTut.addEventListener('click', () => {
        this.hideModal('overlay-gamedev-tutorial');
        this.showVictoryOverlay('gamedev', 500);
      });
    }

    const btnBackGameDev = document.getElementById('btn-back-hub-gamedev');
    if (btnBackGameDev) {
      btnBackGameDev.addEventListener('click', () => {
        this.hideModal('overlay-gamedev-tutorial');
        this.showScreen('hub');
      });
    }

    // 5. Pause & Settings Buttons
    const btnPauseAudio = document.getElementById('btn-audio-toggle');
    if (btnPauseAudio) {
      btnPauseAudio.addEventListener('click', () => {
        if (window.soundEngine) {
          const isMuted = window.soundEngine.toggleMute();
          btnPauseAudio.textContent = isMuted ? '🔇' : '🔊';
        }
      });
    }

    const btnCrtToggle = document.getElementById('btn-crt-toggle');
    if (btnCrtToggle) {
      btnCrtToggle.addEventListener('click', () => {
        document.body.classList.toggle('crt-enabled');
      });
    }

    const btnOpenSettings = document.getElementById('btn-open-settings');
    const btnSaveSettings = document.getElementById('btn-save-settings');
    if (btnOpenSettings) btnOpenSettings.addEventListener('click', () => this.showModal('overlay-settings'));
    if (btnSaveSettings) btnSaveSettings.addEventListener('click', () => this.hideModal('overlay-settings'));

    const btnOpenCredits = document.getElementById('btn-open-credits');
    const btnCloseCreditsFooter = document.getElementById('btn-close-credits-footer');
    if (btnOpenCredits) btnOpenCredits.addEventListener('click', () => this.showModal('overlay-credits'));
    if (btnCloseCreditsFooter) btnCloseCreditsFooter.addEventListener('click', () => this.hideModal('overlay-credits'));

    // Pause Triggers
    const pauseTriggers = document.querySelectorAll('.btn-pause-trigger');
    pauseTriggers.forEach(btn => {
      btn.addEventListener('click', () => this.pauseGame());
    });

    const btnResume = document.getElementById('btn-pause-resume');
    if (btnResume) btnResume.addEventListener('click', () => this.resumeGame());

    const btnRestart = document.getElementById('btn-pause-restart');
    if (btnRestart) {
      btnRestart.addEventListener('click', () => {
        this.hideModal('overlay-pause');
        if (this.currentGame === 'web') this.startWebGame();
        else if (this.currentGame === 'gamedev') this.startGameDevGame();
      });
    }

    const btnExitHub = document.getElementById('btn-pause-hub');
    if (btnExitHub) {
      btnExitHub.addEventListener('click', () => {
        this.hideModal('overlay-pause');
        this.stopActiveGame();
        this.showScreen('hub');
      });
    }

    // Defeat Modal Retry / Hub
    const btnRetry = document.getElementById('btn-retry-game');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        this.hideModal('overlay-defeat');
        if (this.currentGame === 'web') this.startWebGame();
        else if (this.currentGame === 'gamedev') this.startGameDevGame();
      });
    }

    const btnDefeatHub = document.getElementById('btn-defeat-hub');
    if (btnDefeatHub) {
      btnDefeatHub.addEventListener('click', () => {
        this.hideModal('overlay-defeat');
        this.showScreen('hub');
      });
    }

    // Victory Return to Hub Button
    const btnVictoryHub = document.getElementById('btn-victory-hub');
    if (btnVictoryHub) {
      btnVictoryHub.addEventListener('click', () => {
        this.hideModal('overlay-victory');
        this.showScreen('hub');
      });
    }
  }

  openQuickLinksModal() {
    this.showModal('overlay-quick-links');
  }

  showScreen(screenId) {
    const curtain = document.getElementById('screen-fade-curtain');
    
    if (curtain) {
      curtain.classList.add('faded');
      setTimeout(() => {
        this.switchScreenContent(screenId);
        setTimeout(() => {
          curtain.classList.remove('faded');
        }, 100);
      }, 350);
    } else {
      this.switchScreenContent(screenId);
    }
  }

  switchScreenContent(screenId) {
    this.stopActiveGame();

    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.add('hidden'));

    const targetScreen = document.getElementById(`screen-${screenId}`);
    if (targetScreen) targetScreen.classList.remove('hidden');

    this.currentScreen = screenId;

    if (screenId === 'hub') {
      this.hub.init(
        (buildingId) => this.onEnterHubBuilding(buildingId),
        () => this.startIntroDialogue()
      );
      this.hub.start();
    }
  }

  startIntroDialogue() {
    this.showScreen('intro');
    const dialogueLines = [
      "Welcome to μLearn SBC!",
      "I'm your Lead Developer Mentor at Sree Buddha College of Engineering.",
      "Here, learning isn't just about reading documentation — it's about building & playing!",
      "Explore our Village Hub to discover the Web Development & Game Development Learning Circles.",
      "Complete their mini-games or fast-track directly to join our official WhatsApp communities!",
      "Are you ready to start your journey?"
    ];

    window.dialogueEngine.start(dialogueLines, () => {
      this.showScreen('hub');
    });
  }

  onEnterHubBuilding(buildingId) {
    this.hub.stop();
    if (buildingId === 'web_dev') {
      this.showModal('overlay-web-tutorial');
    } else if (buildingId === 'game_dev') {
      this.showModal('overlay-gamedev-tutorial');
    }
  }

  startWebGame() {
    this.currentGame = 'web';
    this.showScreen('web-game');
    this.webGame.init(
      (score) => this.showVictoryOverlay('web', score),
      () => this.showModal('overlay-defeat'),
      (score) => {
        this.pendingWebScore = score;
        this.showModal('overlay-web-continue');
      }
    );
    this.webGame.start();
  }

  startGameDevGame() {
    this.currentGame = 'gamedev';
    this.showScreen('gamedev-game');
    this.gameDevGame.init(
      (score) => this.showVictoryOverlay('gamedev', score),
      () => this.showModal('overlay-defeat')
    );
    this.gameDevGame.start();
  }

  pauseGame() {
    if (this.currentGame === 'web') this.webGame.stop();
    else if (this.currentGame === 'gamedev') this.gameDevGame.stop();
    this.showModal('overlay-pause');
  }

  resumeGame() {
    this.hideModal('overlay-pause');
    if (this.currentGame === 'web') this.webGame.start();
    else if (this.currentGame === 'gamedev') this.gameDevGame.start();
  }

  stopActiveGame() {
    if (this.hub) this.hub.stop();
    if (this.webGame) this.webGame.stop();
    if (this.gameDevGame) this.gameDevGame.stop();
  }

  showVictoryOverlay(lcKey, score) {
    this.stopActiveGame();
    this.showModal('overlay-victory');

    const detailsEl = document.getElementById('lc-details-box');
    const joinLink = document.getElementById('link-join-lc');

    if (lcKey === 'web') {
      if (detailsEl) {
        detailsEl.innerHTML = `
          <h3 style="color: var(--color-cyan); font-size: 16px; margin-bottom: 8px;">🌐 WEB DEVELOPMENT LEARNING CIRCLE</h3>
          <p>You mastered HTML, CSS & JavaScript navigation in the Pac-Man Cyber Maze!</p>
          <p style="margin-top: 6px; color: var(--color-gold);">Connect with fellow web developers, collaborate on projects, and build real-world apps!</p>
        `;
      }
      if (joinLink) joinLink.href = this.lcLinks.web;
    } else if (lcKey === 'gamedev') {
      if (detailsEl) {
        detailsEl.innerHTML = `
          <h3 style="color: var(--color-purple); font-size: 16px; margin-bottom: 8px;">🎮 GAME DEVELOPMENT LEARNING CIRCLE</h3>
          <p>You conquered the 2D platformer peaks and reached the Unity flag portal!</p>
          <p style="margin-top: 6px; color: var(--color-gold);">Learn Unity, C#, Pygame, pixel art animation, and game mechanics with us!</p>
        `;
      }
      if (joinLink) joinLink.href = this.lcLinks.gamedev;
    }
  }

  showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('hidden');
  }

  hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('hidden');
  }
}

// Instantiate on DOM load
window.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
