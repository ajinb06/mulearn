/* ==========================================================================
   μLearn SBC Campus Main Hub Engine
   2D Top-Down RPG Map with Building Portals and Proximity Prompts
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

    // Reduced Player Speed for smooth precision control (1.8)
    this.player = {
      x: 480,
      y: 360,
      w: 32,
      h: 32,
      speed: 1.8,
      direction: 'down',
      isMoving: false,
      animFrame: 0
    };

    // Mentor Elder Developer NPC Position
    this.mentorNPC = {
      x: 480,
      y: 220,
      w: 36,
      h: 44,
      name: 'μLearn SBC Mentor'
    };

    // Buildings & Glowing Portals
    this.buildings = [
      {
        id: 'web_dev',
        name: '🌐 Web Development LC',
        x: 160,
        y: 120,
        w: 180,
        h: 160,
        portalX: 250,
        portalY: 270,
        portalRadius: 36,
        color: '#00d2ff',
        description: 'Master HTML, CSS, JS & Modern Web Frameworks!'
      },
      {
        id: 'game_dev',
        name: '🎮 Game Development LC',
        x: 620,
        y: 120,
        w: 180,
        h: 160,
        portalX: 710,
        portalY: 270,
        portalRadius: 36,
        color: '#9d4edd',
        description: 'Create 2D/3D games with Unity, Godot & Pygame!'
      }
    ];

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

    // Update Proximity UI Prompts
    const promptEl = document.getElementById('hub-prompt');
    const promptTextEl = document.getElementById('prompt-text');

    if (this.activePortal) {
      if (promptEl) promptEl.classList.remove('hidden');
      if (promptTextEl) promptTextEl.textContent = `Enter ${this.activePortal.name}`;
      
      if (input.onPress('e') || input.onPress('enter')) {
        this.stop();
        if (this.onEnterBuilding) this.onEnterBuilding(this.activePortal.id);
      }
    } else if (this.activeNPC) {
      if (promptEl) promptEl.classList.remove('hidden');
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

    // Draw Building Glowing Portals
    for (let b of this.buildings) {
      const pulse = Math.sin(Date.now() / 300) * 4;
      
      // Portal Outer Ring
      this.ctx.save();
      this.ctx.fillStyle = b.color;
      this.ctx.globalAlpha = 0.25;
      this.ctx.beginPath();
      this.ctx.arc(b.portalX, b.portalY, b.portalRadius + pulse, 0, Math.PI * 2);
      this.ctx.fill();

      // Portal Inner Core
      this.ctx.globalAlpha = 0.65;
      this.ctx.beginPath();
      this.ctx.arc(b.portalX, b.portalY, b.portalRadius - 8, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();

      // Building Label Badge
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      this.ctx.fillRect(b.x - 10, b.y - 30, b.w + 20, 24);
      this.ctx.strokeStyle = b.color;
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(b.x - 10, b.y - 30, b.w + 20, 24);

      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '10px "Press Start 2P", monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(b.name, b.x + b.w / 2, b.y - 14);
    }

    // Draw Mentor Elder Developer NPC
    PixelSprites.drawMentor(this.ctx, this.mentorNPC.x, this.mentorNPC.y, this.mentorNPC.w, this.mentorNPC.h);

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
  }
}

window.CampusHub = CampusHub;
