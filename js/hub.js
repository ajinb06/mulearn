/* ==========================================================================
   μLearn SBC Campus Main Hub Engine
   2D Top-Down RPG Village with Falling Pixel Leaves, Water Shimmers,
   Wooden Hanging Signs & Floating Contextual Prompts
   ========================================================================== */

class CampusHub {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    
    // Background Image
    this.bgImage = new Image();
    this.bgImage.src = 'assets/images/hub_bg.jpg';
    this.bgLoaded = false;
    this.bgImage.onload = () => { this.bgLoaded = true; };

    // Player Object
    this.player = {
      x: 480,
      y: 360,
      w: 32,
      h: 32,
      speed: 1.8,
      direction: 'down',
      isMoving: false
    };

    // Mentor Elder Developer NPC Position
    this.mentorNPC = {
      x: 480,
      y: 220,
      w: 36,
      h: 44,
      name: 'μLearn Mentor'
    };

    // Buildings & Wooden Signposts
    this.buildings = [
      {
        id: 'web_dev',
        name: 'WEB DEV LC',
        x: 160,
        y: 120,
        w: 180,
        h: 160,
        portalX: 250,
        portalY: 270,
        portalRadius: 36,
        color: '#00f0ff'
      },
      {
        id: 'game_dev',
        name: 'GAME DEV LC',
        x: 620,
        y: 120,
        w: 180,
        h: 160,
        portalX: 710,
        portalY: 270,
        portalRadius: 36,
        color: '#a855f7'
      }
    ];

    // Living World Environment Particles (Falling Leaves)
    this.leaves = [];
    for (let i = 0; i < 24; i++) {
      this.leaves.push({
        x: Math.random() * 960,
        y: Math.random() * 540,
        speedX: Math.random() * 0.8 + 0.3,
        speedY: Math.random() * 0.6 + 0.4,
        size: Math.random() * 3 + 2,
        color: Math.random() > 0.5 ? '#22c55e' : '#eab308'
      });
    }

    this.activePortal = null;
    this.activeNPC = null;
    this.isRunning = false;
    this.animLoop = null;

    // Callbacks
    this.onEnterBuilding = null;
    this.onTalkMentor = null;
  }

  init(onEnterBuilding, onTalkMentor) {
    this.onEnterBuilding = onEnterBuilding;
    this.onTalkMentor = onTalkMentor;
    this.player.x = 480;
    this.player.y = 360;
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
    p.isMoving = false;

    let dx = 0;
    let dy = 0;

    // Update Falling Leaves
    for (let leaf of this.leaves) {
      leaf.x += leaf.speedX;
      leaf.y += leaf.speedY;
      if (leaf.x > this.canvas.width) leaf.x = 0;
      if (leaf.y > this.canvas.height) leaf.y = 0;
    }

    // Handle WASD & Arrow Key Movement
    if (input.isDown('w') || input.isDown('arrowup')) { dy -= 1; p.direction = 'up'; }
    if (input.isDown('s') || input.isDown('arrowdown')) { dy += 1; p.direction = 'down'; }
    if (input.isDown('a') || input.isDown('arrowleft')) { dx -= 1; p.direction = 'left'; }
    if (input.isDown('d') || input.isDown('arrowright')) { dx += 1; p.direction = 'right'; }

    if (dx !== 0 || dy !== 0) {
      p.isMoving = true;
      const length = Math.hypot(dx, dy);
      p.x += (dx / length) * p.speed;
      p.y += (dy / length) * p.speed;

      // Keep within map boundaries
      p.x = Math.max(20, Math.min(this.canvas.width - p.w - 20, p.x));
      p.y = Math.max(100, Math.min(this.canvas.height - p.h - 20, p.y));
    }

    // Check Proximity to Portal Buildings
    this.activePortal = null;
    for (let b of this.buildings) {
      const dist = Math.hypot((p.x + p.w / 2) - b.portalX, (p.y + p.h / 2) - b.portalY);
      if (dist < b.portalRadius) {
        this.activePortal = b;
        break;
      }
    }

    // Check Proximity to Mentor NPC
    const mentorDist = Math.hypot((p.x + p.w / 2) - (this.mentorNPC.x + 18), (p.y + p.h / 2) - (this.mentorNPC.y + 20));
    this.activeNPC = (mentorDist < 45) ? this.mentorNPC : null;

    // Update Floating Proximity UI Prompt Position & Text
    const promptEl = document.getElementById('hub-prompt');
    const promptTextEl = document.getElementById('prompt-text');

    if (this.activePortal) {
      if (promptEl) {
        promptEl.classList.remove('hidden');
        promptEl.style.left = `${this.activePortal.portalX}px`;
        promptEl.style.top = `${this.activePortal.portalY - 30}px`;
      }
      if (promptTextEl) promptTextEl.textContent = `Enter ${this.activePortal.name}`;
      
      if (input.onPress('e') || input.onPress('enter')) {
        this.stop();
        if (this.onEnterBuilding) this.onEnterBuilding(this.activePortal.id);
      }
    } else if (this.activeNPC) {
      if (promptEl) {
        promptEl.classList.remove('hidden');
        promptEl.style.left = `${this.mentorNPC.x + 18}px`;
        promptEl.style.top = `${this.mentorNPC.y - 20}px`;
      }
      if (promptTextEl) promptTextEl.textContent = `Talk to ${this.activeNPC.name}`;
      
      if (input.onPress('e') || input.onPress('enter')) {
        if (this.onTalkMentor) this.onTalkMentor();
      }
    } else {
      if (promptEl) promptEl.classList.add('hidden');
    }
  }

  render() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Background Map Image
    if (this.bgLoaded) {
      this.ctx.drawImage(this.bgImage, 0, 0, this.canvas.width, this.canvas.height);
    } else {
      this.ctx.fillStyle = '#1e2638';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Draw Water Shimmer Ripple Reflections
    const shimmerTime = Date.now() / 400;
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    this.ctx.fillRect(400 + Math.sin(shimmerTime) * 10, 480, 80, 3);
    this.ctx.fillRect(520 + Math.cos(shimmerTime) * 12, 495, 60, 2);

    // Draw Building Portals & Wooden Hanging Signposts
    for (let b of this.buildings) {
      const pulse = Math.sin(Date.now() / 300) * 4;
      
      // Portal Glowing Ring
      this.ctx.save();
      this.ctx.fillStyle = b.color;
      this.ctx.globalAlpha = 0.25;
      this.ctx.beginPath();
      this.ctx.arc(b.portalX, b.portalY, b.portalRadius + pulse, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.globalAlpha = 0.65;
      this.ctx.beginPath();
      this.ctx.arc(b.portalX, b.portalY, b.portalRadius - 8, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();

      // Wooden Hanging Signpost
      const signW = 140;
      const signH = 26;
      const signX = b.x + b.w / 2 - signW / 2;
      const signY = b.y - 35;

      // Hanging Rope Strings
      this.ctx.strokeStyle = '#24140e';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(signX + 20, signY);
      this.ctx.lineTo(signX + 20, signY - 12);
      this.ctx.moveTo(signX + signW - 20, signY);
      this.ctx.lineTo(signX + signW - 20, signY - 12);
      this.ctx.stroke();

      // Wooden Board
      this.ctx.fillStyle = '#5c3826';
      this.ctx.fillRect(signX, signY, signW, signH);
      this.ctx.strokeStyle = '#3a2218';
      this.ctx.lineWidth = 3;
      this.ctx.strokeRect(signX, signY, signW, signH);

      // Sign Title Text
      this.ctx.fillStyle = '#ffcb47';
      this.ctx.font = '10px "Press Start 2P", monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(b.name, signX + signW / 2, signY + 17);
    }

    // Draw Mentor Elder Developer NPC
    PixelSprites.drawPixelMentorPortrait(this.ctx, this.mentorNPC.x, this.mentorNPC.y, 40);

    // Draw Player Character (Coral Horned Rune Knight)
    PixelSprites.drawPlayer(
      this.ctx, 
      this.player.x, 
      this.player.y, 
      this.player.w, 
      this.player.h, 
      this.player.direction,
      this.player.isMoving ? Math.floor(Date.now() / 150) : 0
    );

    // Draw Falling Pixel Leaves
    for (let leaf of this.leaves) {
      this.ctx.fillStyle = leaf.color;
      this.ctx.fillRect(leaf.x, leaf.y, leaf.size, leaf.size);
    }
  }
}

window.CampusHub = CampusHub;
