/* ==========================================================================
   μLearn SBC Game Dev LC Mini-Game (2D Celeste-Style Platformer)
   Parallax background scrolling, particle dust/sparkle effects, 
   animated gold coins, and moving platform physics!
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
    this.particles = [];
    this.floatingTexts = [];

    // Clean Platform Layout & Heights [x, y, w, h, isMoving]
    this.platforms = [
      { x: 0, y: 480, w: 960, h: 60, isGrass: true },        // Ground Floor
      { x: 90, y: 400, w: 140, h: 20, isGrass: true },       // 1st Platform
      { x: 270, y: 310, w: 140, h: 20, isGrass: true },       // 2nd Platform
      { x: 460, y: 220, w: 140, h: 20, isGrass: true },       // 3rd Platform
      { x: 670, y: 140, w: 230, h: 20, isGrass: true },       // High Finish Flag Island
      // Moving Platform over Spike Gap
      { x: 300, y: 410, w: 110, h: 18, isMoving: true, minX: 250, maxX: 420, speedX: 1.2, dir: 1 }
    ];

    // Spike Hazards on Ground [x, y, w, h]
    this.spikes = [
      { x: 260, y: 460, w: 50, h: 20 },
      { x: 580, y: 460, w: 60, h: 20 }
    ];

    this.coins = [];
    this.finishGate = { x: 840, y: 92, w: 32, h: 48 };
    this.score = 0;
    this.collectedCoins = 0;
    this.totalCoins = 6;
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
    this.collectedCoins = 0;
    this.lives = 3;
    this.jumpPressed = false;
    this.particles = [];
    this.floatingTexts = [];

    // Smooth Player Mechanics
    this.player = {
      x: 40,
      y: 400,
      w: 26,
      h: 30,
      vx: 0,
      vy: 0,
      speed: 3.0,
      jumpForce: -11.5,
      gravity: 0.55,
      maxFallSpeed: 11,
      isGrounded: false,
      invincibleTimer: 0
    };

    // Gold Coin Collectibles
    this.coins = [
      { x: 140, y: 360, collected: false },
      { x: 320, y: 270, collected: false },
      { x: 510, y: 180, collected: false },
      { x: 740, y: 100, collected: false },
      { x: 350, y: 370, collected: false },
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

    // Update Moving Platforms
    for (let plat of this.platforms) {
      if (plat.isMoving) {
        plat.x += plat.speedX * plat.dir;
        if (plat.x >= plat.maxX) { plat.x = plat.maxX; plat.dir = -1; }
        if (plat.x <= plat.minX) { plat.x = plat.minX; plat.dir = 1; }

        // Carry grounded player with platform movement
        if (p.isGrounded && p.y + p.h === plat.y && p.x + p.w > plat.x && p.x < plat.x + plat.w) {
          p.x += plat.speedX * plat.dir;
        }
      }
    }

    // Horizontal Movement
    if (input.isDown('a') || input.isDown('arrowleft')) {
      p.vx = -p.speed;
    } else if (input.isDown('d') || input.isDown('arrowright')) {
      p.vx = p.speed;
    } else {
      p.vx *= 0.75;
    }

    // Jump Input
    const isJumpKey = input.isDown(' ') || input.isDown('space') || input.isDown('w') || input.isDown('arrowup');
    if (isJumpKey && !this.jumpPressed && p.isGrounded) {
      p.vy = p.jumpForce;
      p.isGrounded = false;
      this.jumpPressed = true;
      this.spawnDust(p.x + p.w / 2, p.y + p.h);
      if (window.soundEngine) window.soundEngine.playJump();
    }
    if (!isJumpKey) {
      this.jumpPressed = false;
    }

    // Apply Gravity
    p.vy = Math.min(p.maxFallSpeed, p.vy + p.gravity);

    // Horizontal Position
    p.x += p.vx;
    if (p.x < 0) p.x = 0;
    if (p.x + p.w > this.canvas.width) p.x = this.canvas.width - p.w;

    // Vertical Position & Platform Collisions
    const prevY = p.y;
    p.y += p.vy;
    p.isGrounded = false;

    for (let plat of this.platforms) {
      if (p.x + p.w > plat.x && p.x < plat.x + plat.w) {
        if (prevY + p.h <= plat.y + 6 && p.y + p.h >= plat.y && p.vy >= 0) {
          p.y = plat.y - p.h;
          p.vy = 0;
          if (!p.isGrounded) {
            this.spawnDust(p.x + p.w / 2, p.y + p.h);
          }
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

    // Spike Hazard Collision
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

    // Gold Coin Pickups
    for (let c of this.coins) {
      if (!c.collected && Math.hypot((p.x + p.w / 2) - c.x, (p.y + p.h / 2) - c.y) < 22) {
        c.collected = true;
        this.score += 250;
        this.collectedCoins++;
        this.spawnSparkles(c.x, c.y);
        this.addFloatingText('+250', c.x, c.y);
        if (window.soundEngine) window.soundEngine.playPickup();
        this.updateHUD();
      }
    }

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let pt = this.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    // Update Floating Text
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      let ft = this.floatingTexts[i];
      ft.y -= 1;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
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

  spawnDust(x, y) {
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 2,
        vy: -Math.random() * 1.5,
        color: '#cbd5e1',
        size: Math.random() * 4 + 2,
        life: 0.3
      });
    }
  }

  spawnSparkles(x, y) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        color: '#ffcb47',
        size: Math.random() * 3 + 2,
        life: 0.4
      });
    }
  }

  addFloatingText(text, x, y) {
    this.floatingTexts.push({ text: text, x: x, y: y, life: 0.8 });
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
    if (gemsEl) gemsEl.textContent = `${this.collectedCoins}/${this.totalCoins}`;
    if (livesEl) livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives));
  }

  render() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. PARALLAX BACKGROUND SCROLLING (0.25x player position)
    const parallaxOffset = (this.player ? this.player.x : 0) * 0.15;
    if (this.bgLoaded) {
      this.ctx.drawImage(this.bgImage, -parallaxOffset, 0, this.canvas.width + 150, this.canvas.height);
    } else {
      this.ctx.fillStyle = '#0d131d';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // 2. RENDER PLATFORMS
    for (let plat of this.platforms) {
      if (plat.isMoving) {
        PixelSprites.drawWoodPlatform(this.ctx, plat.x, plat.y, plat.w, plat.h);
      } else {
        PixelSprites.drawGrassTile(this.ctx, plat.x, plat.y, plat.w, plat.h);
      }
    }

    // 3. RENDER GROUND SPIKES
    this.ctx.fillStyle = '#ef4444';
    for (let s of this.spikes) {
      this.ctx.beginPath();
      this.ctx.moveTo(s.x, s.y + s.h);
      this.ctx.lineTo(s.x + s.w / 2, s.y);
      this.ctx.lineTo(s.x + s.w, s.y + s.h);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // 4. RENDER ANIMATED GOLD COINS
    const animFrame = Math.floor(Date.now() / 150);
    for (let c of this.coins) {
      if (!c.collected) {
        PixelSprites.drawAnimatedCoin(this.ctx, c.x - 10, c.y - 10, 20, animFrame);
      }
    }

    // 5. RENDER PARTICLES
    for (let pt of this.particles) {
      this.ctx.fillStyle = pt.color;
      this.ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }

    // 6. RENDER FLOATING TEXT
    this.ctx.fillStyle = '#ffcb47';
    this.ctx.font = '10px "Press Start 2P", monospace';
    for (let ft of this.floatingTexts) {
      this.ctx.fillText(ft.text, ft.x - 15, ft.y);
    }

    // 7. RENDER FINISH GATE FLAG
    this.ctx.fillStyle = '#a855f7';
    this.ctx.fillRect(this.finishGate.x, this.finishGate.y, 4, 48);
    this.ctx.fillRect(this.finishGate.x + 4, this.finishGate.y, 24, 16);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '8px monospace';
    this.ctx.fillText('LC', this.finishGate.x + 8, this.finishGate.y + 12);

    // 8. RENDER PLAYER CHARACTER
    const p = this.player;
    if (p.invincibleTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0) {
      // Invincibility flash
    } else {
      PixelSprites.drawPlayer(this.ctx, p.x, p.y, p.w, p.h, p.vx >= 0 ? 'right' : 'left', Math.floor(Date.now() / 150));
    }
  }
}

window.GameDevPlatformer = GameDevPlatformer;
