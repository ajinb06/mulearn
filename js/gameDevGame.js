/* ==========================================================================
   μLearn SBC Game Dev LC Mini-Game (2D Celeste-Style Platformer)
   Clean mountain background, responsive jump physics (-11.5) 
   and precision player speed (3.0)!
   ========================================================================== */

class GameDevPlatformer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

    // Background Image (Clean Mountain Sky Background)
    this.bgImage = new Image();
    this.bgImage.src = 'assets/images/platformer_bg.jpg';
    this.bgLoaded = false;
    this.bgImage.onload = () => { this.bgLoaded = true; };

    this.player = null;

    // Clean Platform Layout & Heights [x, y, w, h]
    this.platforms = [
      { x: 0, y: 480, w: 960, h: 60 },     // Ground Floor
      { x: 100, y: 400, w: 150, h: 20 },   // 1st Platform (Easily reachable from ground!)
      { x: 280, y: 310, w: 150, h: 20 },   // 2nd Platform
      { x: 470, y: 220, w: 150, h: 20 },   // 3rd Platform
      { x: 680, y: 140, w: 220, h: 20 },   // 4th Platform (High Finish Flag Island)
      { x: 440, y: 400, w: 130, h: 20 }    // Lower Step Platform over Ground Spikes
    ];

    // Spike Hazards on Ground [x, y, w, h]
    this.spikes = [
      { x: 280, y: 460, w: 40, h: 20 },
      { x: 600, y: 460, w: 60, h: 20 }
    ];

    this.gems = [];
    this.finishGate = { x: 830, y: 92, w: 32, h: 48 };
    this.score = 0;
    this.collectedGems = 0;
    this.totalGems = 6;
    this.lives = 3;
    this.isRunning = false;
    this.animLoop = null;
    this.jumpPressed = false;

    // Callbacks
    this.onVictory = null;
    this.onDefeat = null;
  }

  init(onVictory, onDefeat) {
    this.onVictory = onVictory;
    this.onDefeat = onDefeat;
    this.resetGame();
  }

  resetGame() {
    this.stop();
    this.score = 0;
    this.collectedGems = 0;
    this.lives = 3;
    this.jumpPressed = false;

    // Reduced Player Speed for smooth precision control (3.0)
    this.player = {
      x: 40,
      y: 400,
      w: 26,
      h: 30,
      vx: 0,
      vy: 0,
      speed: 3.0,       // Reduced precision speed
      jumpForce: -11.5, // Strong upward jump to easily reach 1st platform
      gravity: 0.55,    // Smooth Mario/Celeste jump arc
      maxFallSpeed: 11,
      isGrounded: false,
      invincibleTimer: 0
    };

    // Aligned Unity Gem Locations
    this.gems = [
      { x: 160, y: 360, collected: false },
      { x: 340, y: 270, collected: false },
      { x: 520, y: 180, collected: false },
      { x: 740, y: 100, collected: false },
      { x: 470, y: 360, collected: false },
      { x: 880, y: 440, collected: false }
    ];

    this.updateHUD();
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    let lastTime = performance.now();

    const loop = (now) => {
      if (!this.isRunning) return;
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      this.update(dt);
      this.render();

      this.animLoop = requestAnimationFrame(loop);
    };
    this.animLoop = requestAnimationFrame(loop);
  }

  stop() {
    this.isRunning = false;
    if (this.animLoop) {
      cancelAnimationFrame(this.animLoop);
      this.animLoop = null;
    }
  }

  update(dt) {
    const p = this.player;
    const input = window.inputManager;

    if (p.invincibleTimer > 0) p.invincibleTimer -= dt;

    // Horizontal Movement
    if (input.isDown('a') || input.isDown('arrowleft')) {
      p.vx = -p.speed;
    } else if (input.isDown('d') || input.isDown('arrowright')) {
      p.vx = p.speed;
    } else {
      p.vx *= 0.75;
    }

    // Jump Input (Single Jump Trigger Guard)
    const isJumpKey = input.isDown(' ') || input.isDown('space') || input.isDown('w') || input.isDown('arrowup');
    if (isJumpKey && !this.jumpPressed && p.isGrounded) {
      p.vy = p.jumpForce;
      p.isGrounded = false;
      this.jumpPressed = true;
      if (window.soundEngine) window.soundEngine.playJump();
    }
    if (!isJumpKey) {
      this.jumpPressed = false;
    }

    // Apply Gravity
    p.vy = Math.min(p.maxFallSpeed, p.vy + p.gravity);

    // Apply Horizontal Position & Wall Bounds
    p.x += p.vx;
    if (p.x < 0) p.x = 0;
    if (p.x + p.w > this.canvas.width) p.x = this.canvas.width - p.w;

    // Apply Vertical Position & Platform Collisions
    const prevY = p.y;
    p.y += p.vy;
    p.isGrounded = false;

    for (let plat of this.platforms) {
      if (p.x + p.w > plat.x && p.x < plat.x + plat.w) {
        if (prevY + p.h <= plat.y + 6 && p.y + p.h >= plat.y && p.vy >= 0) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.isGrounded = true;
        }
      }
    }

    // Pit Fall Check
    if (p.y > 520) {
      this.handlePlayerDamage();
      p.x = 40;
      p.y = 400;
      p.vy = 0;
    }

    // Accurate Spike Hazard Collision Box (Inner Apex Check)
    for (let s of this.spikes) {
      if (
        p.x + p.w > s.x + 8 &&
        p.x < s.x + s.w - 8 &&
        p.y + p.h > s.y + 10 &&
        p.y < s.y + s.h
      ) {
        this.handlePlayerDamage();
      }
    }

    // Gem Pickups
    for (let g of this.gems) {
      if (!g.collected && Math.hypot((p.x + p.w / 2) - g.x, (p.y + p.h / 2) - g.y) < 22) {
        g.collected = true;
        this.score += 250;
        this.collectedGems++;
        if (window.soundEngine) window.soundEngine.playPickup();
        this.updateHUD();
      }
    }

    // Finish Gate Portal Collision
    if (
      p.x + p.w > this.finishGate.x &&
      p.x < this.finishGate.x + this.finishGate.w &&
      p.y + p.h > this.finishGate.y &&
      p.y < this.finishGate.y + this.finishGate.h
    ) {
      this.stop();
      if (window.soundEngine) window.soundEngine.playVictory();
      if (this.onVictory) this.onVictory(this.score + 500);
    }
  }

  handlePlayerDamage() {
    const p = this.player;
    if (p.invincibleTimer <= 0) {
      this.lives--;
      p.invincibleTimer = 1.5;
      p.vy = -7;
      if (window.soundEngine) window.soundEngine.playHit();
      this.updateHUD();

      if (this.lives <= 0) {
        this.stop();
        if (this.onDefeat) this.onDefeat();
      }
    }
  }

  updateHUD() {
    const scoreEl = document.getElementById('gamedev-score');
    const gemsEl = document.getElementById('gamedev-gems');
    const livesEl = document.getElementById('gamedev-lives');

    if (scoreEl) scoreEl.textContent = this.score.toString().padStart(4, '0');
    if (gemsEl) gemsEl.textContent = `${this.collectedGems}/${this.totalGems}`;
    if (livesEl) livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives));
  }

  render() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Render Clean Mountain Sky Background
    if (this.bgLoaded) {
      this.ctx.drawImage(this.bgImage, 0, 0, this.canvas.width, this.canvas.height);
    } else {
      this.ctx.fillStyle = '#1e1b4b';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Render Clean Pixel Platforms
    for (let plat of this.platforms) {
      this.ctx.fillStyle = '#38b000';
      this.ctx.fillRect(plat.x, plat.y, plat.w, 6);
      this.ctx.fillStyle = '#6b705c';
      this.ctx.fillRect(plat.x, plat.y + 6, plat.w, plat.h - 6);
      this.ctx.strokeStyle = '#2b9348';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
    }

    // Render Ground Spikes
    this.ctx.fillStyle = '#d90429';
    for (let s of this.spikes) {
      this.ctx.beginPath();
      this.ctx.moveTo(s.x, s.y + s.h);
      this.ctx.lineTo(s.x + s.w / 2, s.y);
      this.ctx.lineTo(s.x + s.w, s.y + s.h);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // Render Unity Gems
    for (let g of this.gems) {
      if (!g.collected) {
        PixelSprites.drawUnityGem(this.ctx, g.x, g.y, 24);
      }
    }

    // Render Finish Gate Flag
    PixelSprites.drawFinishGate(this.ctx, this.finishGate.x, this.finishGate.y);

    // Render Player Character
    const p = this.player;
    if (p.invincibleTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0) {
      // Invincibility flash
    } else {
      PixelSprites.drawPlayer(this.ctx, p.x, p.y, p.w, p.h, p.vx >= 0 ? 'right' : 'left');
    }
  }
}

window.GameDevPlatformer = GameDevPlatformer;
