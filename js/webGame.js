/* ==========================================================================
   μLearn SBC Web Dev LC Mini-Game (Pac-Man Cyber Maze)
   Authentic Pac-Man Ghost AI (Chaser, Interceptor & Flanker Targeting AI).
   Reduced Enemy Speeds (0.45 - 0.55) for casual, beginner-friendly gameplay!
   High-Contrast Dark Walls (#0f172a) with Bold Neon Cyan Outlines (#00f0ff).
   Reduced Player Speed (1.0) & Interactive Continue Prompt Choice at Goal (30).
   ========================================================================== */

class WebDevPacman {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    
    this.gridCols = 19;
    this.gridRows = 11;
    this.cellSize = 48; // 19x48 = 912, 11x48 = 528
    this.offsetX = 24;
    this.offsetY = 6;

    // High Contrast Cyber Grid Layout (1 = Solid Wall, 0 = Open Corridor, 2 = Ghost Spawn)
    this.mazeMap = [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1],
      [1,0,1,1,0,0,1,0,1,1,1,0,1,0,0,1,1,0,1],
      [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1],
      [1,0,0,0,1,1,0,1,1,0,1,1,0,1,1,0,0,0,1],
      [1,1,1,0,1,0,0,1,0,0,0,1,0,0,1,0,1,1,1],
      [1,0,0,0,1,1,0,1,1,1,1,1,0,1,1,0,0,0,1],
      [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1],
      [1,0,1,1,0,0,1,0,1,1,1,0,1,0,0,1,1,0,1],
      [1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ];

    this.player = null;
    this.ghosts = [];
    this.items = [];
    this.score = 0;
    this.collectedItems = 0;
    this.targetItems = 30; // 30-item target goal requested by user!
    this.lives = 3;
    this.isRunning = false;
    this.animLoop = null;
    this.isEndlessMode = false;
    this.hasPromptedContinue = false;

    // Callbacks
    this.onVictory = null;
    this.onDefeat = null;
    this.onAskContinue = null;
  }

  init(onVictory, onDefeat, onAskContinue) {
    this.onVictory = onVictory;
    this.onDefeat = onDefeat;
    this.onAskContinue = onAskContinue;
    this.resetGame();
  }

  resetGame() {
    this.stop();
    this.score = 0;
    this.collectedItems = 0;
    this.lives = 3;
    this.isEndlessMode = false;
    this.hasPromptedContinue = false;

    // Reduced Player Speed for smooth precision control (1.0)
    this.player = {
      x: 1 * this.cellSize + this.offsetX,
      y: 1 * this.cellSize + this.offsetY,
      size: 26,
      speed: 1.0,
      dirX: 0,
      dirY: 0,
      nextDirX: 0,
      nextDirY: 0,
      direction: 'right',
      invincibleTimer: 0
    };

    // Reduced Enemy Speeds (0.45 - 0.55) for casual, beginner-friendly gameplay!
    this.ghosts = [
      {
        id: 'blinky',
        type: 'bug',
        x: 9 * this.cellSize + this.offsetX + 12,
        y: 4 * this.cellSize + this.offsetY + 12,
        speed: 0.55, // Reduced from 0.95
        dirX: 0,
        dirY: -1,
        aiMode: 'chaser'
      },
      {
        id: 'pinky',
        type: 'ghost',
        x: 8 * this.cellSize + this.offsetX + 12,
        y: 5 * this.cellSize + this.offsetY + 12,
        speed: 0.50, // Reduced from 0.90
        dirX: 1,
        dirY: 0,
        aiMode: 'interceptor'
      },
      {
        id: 'clyde',
        type: 'bug',
        x: 10 * this.cellSize + this.offsetX + 12,
        y: 5 * this.cellSize + this.offsetY + 12,
        speed: 0.45, // Reduced from 0.85
        dirX: -1,
        dirY: 0,
        aiMode: 'flanker'
      }
    ];

    // Populate Collectible Tech Badges (HTML/CSS/JS)
    this.items = [];
    let types = ['H', 'C', 'JS'];
    let typeIdx = 0;

    for (let r = 0; r < this.gridRows; r++) {
      for (let c = 0; c < this.gridCols; c++) {
        if (this.mazeMap[r][c] === 0 && !(r === 1 && c === 1)) {
          this.items.push({
            x: c * this.cellSize + this.offsetX + 12,
            y: r * this.cellSize + this.offsetY + 12,
            size: 24,
            type: types[typeIdx % 3],
            collected: false
          });
          typeIdx++;
        }
      }
    }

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

    // Buffer Next Movement Direction
    if (input.isDown('w') || input.isDown('arrowup')) { p.nextDirX = 0; p.nextDirY = -1; p.direction = 'up'; }
    if (input.isDown('s') || input.isDown('arrowdown')) { p.nextDirX = 0; p.nextDirY = 1; p.direction = 'down'; }
    if (input.isDown('a') || input.isDown('arrowleft')) { p.nextDirX = -1; p.nextDirY = 0; p.direction = 'left'; }
    if (input.isDown('d') || input.isDown('arrowright')) { p.nextDirX = 1; p.nextDirY = 0; p.direction = 'right'; }

    // Try applying buffered turn if aligned with corridor
    if (p.nextDirX !== 0 || p.nextDirY !== 0) {
      if (this.canMove(p.x, p.y, p.nextDirX, p.nextDirY, p.speed, p.size)) {
        p.dirX = p.nextDirX;
        p.dirY = p.nextDirY;
      }
    }

    // Move player if path clear
    if (this.canMove(p.x, p.y, p.dirX, p.dirY, p.speed, p.size)) {
      p.x += p.dirX * p.speed;
      p.y += p.dirY * p.speed;
    }

    // Item Pickups
    for (let item of this.items) {
      if (!item.collected && Math.hypot((p.x + p.size / 2) - (item.x + item.size / 2), (p.y + p.size / 2) - (item.y + item.size / 2)) < 20) {
        item.collected = true;
        this.score += 100;
        this.collectedItems++;
        if (window.soundEngine) window.soundEngine.playPickup();
        this.updateHUD();

        // Target Goal Reached (30 items) -> Ask User if they want to continue!
        if (this.collectedItems >= this.targetItems && !this.isEndlessMode && !this.hasPromptedContinue) {
          this.hasPromptedContinue = true;
          this.stop();
          if (this.onAskContinue) {
            this.onAskContinue(this.score);
          } else if (this.onVictory) {
            this.onVictory(this.score);
          }
          return;
        }
      }
    }

    // AUTHENTIC PAC-MAN GHOST AI MOVEMENT & TARGETING
    this.updateGhosts(dt);
  }

  updateGhosts(dt) {
    const p = this.player;
    const playerCol = Math.floor((p.x - this.offsetX + p.size / 2) / this.cellSize);
    const playerRow = Math.floor((p.y - this.offsetY + p.size / 2) / this.cellSize);

    for (let g of this.ghosts) {
      const gSize = 24;
      const gCenterX = g.x + gSize / 2;
      const gCenterY = g.y + gSize / 2;

      const gCol = Math.floor((gCenterX - this.offsetX) / this.cellSize);
      const gRow = Math.floor((gCenterY - this.offsetY) / this.cellSize);

      // Check if near the center of its current tile
      const tileCenterX = gCol * this.cellSize + this.offsetX + this.cellSize / 2;
      const tileCenterY = gRow * this.cellSize + this.offsetY + this.cellSize / 2;
      const distToCenter = Math.hypot(gCenterX - tileCenterX, gCenterY - tileCenterY);

      if (distToCenter < g.speed * 2.0) {
        // Compute Target Grid Tile based on authentic Pac-Man Ghost AI role
        let targetCol = playerCol;
        let targetRow = playerRow;

        if (g.aiMode === 'interceptor') {
          targetCol = Math.max(1, Math.min(this.gridCols - 2, playerCol + (p.dirX || 1) * 3));
          targetRow = Math.max(1, Math.min(this.gridRows - 2, playerRow + (p.dirY || 0) * 3));
        } else if (g.aiMode === 'flanker') {
          const distToPlayer = Math.hypot(gCol - playerCol, gRow - playerRow);
          if (distToPlayer < 5) {
            targetCol = 1;
            targetRow = 9;
          }
        }

        // Available directions from current tile
        const allDirs = [
          { x: 1, y: 0 },
          { x: -1, y: 0 },
          { x: 0, y: 1 },
          { x: 0, y: -1 }
        ];

        // Filter directions that are passable tiles (map value !== 1)
        let validDirs = allDirs.filter(d => {
          const nc = gCol + d.x;
          const nr = gRow + d.y;
          if (nr < 0 || nr >= this.gridRows || nc < 0 || nc >= this.gridCols) return false;
          return this.mazeMap[nr][nc] !== 1;
        });

        // Filter out reverse direction unless dead end
        if (validDirs.length > 1) {
          const noReverse = validDirs.filter(d => !(d.x === -g.dirX && d.y === -g.dirY));
          if (noReverse.length > 0) validDirs = noReverse;
        }

        // Pick direction closest to target tile
        if (validDirs.length > 0) {
          let bestDir = validDirs[0];
          let minDist = Infinity;

          for (let d of validDirs) {
            const nextCol = gCol + d.x;
            const nextRow = gRow + d.y;
            const distSq = Math.pow(nextCol - targetCol, 2) + Math.pow(nextRow - targetRow, 2);
            if (distSq < minDist) {
              minDist = distSq;
              bestDir = d;
            }
          }

          g.dirX = bestDir.x;
          g.dirY = bestDir.y;
        }
      }

      // Move ghost in its current direction
      let nextX = g.x + g.dirX * g.speed;
      let nextY = g.y + g.dirY * g.speed;

      if (this.canMove(nextX, nextY, 0, 0, 0, gSize)) {
        g.x = nextX;
        g.y = nextY;
      } else {
        // Fallback: pick any open direction if path blocked
        const fallbackDirs = [ {x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1} ].filter(d => {
          const nc = gCol + d.x;
          const nr = gRow + d.y;
          return nr >= 0 && nr < this.gridRows && nc >= 0 && nc < this.gridCols && this.mazeMap[nr][nc] !== 1;
        });
        if (fallbackDirs.length > 0) {
          const pick = fallbackDirs[Math.floor(Math.random() * fallbackDirs.length)];
          g.dirX = pick.x;
          g.dirY = pick.y;
          g.x += g.dirX * g.speed;
          g.y += g.dirY * g.speed;
        }
      }

      // Player-Enemy Collision Check
      if (Math.hypot((p.x + p.size / 2) - (g.x + gSize / 2), (p.y + p.size / 2) - (g.y + gSize / 2)) < 20) {
        if (p.invincibleTimer <= 0) {
          this.lives--;
          p.invincibleTimer = 1.5;
          p.x = 1 * this.cellSize + this.offsetX;
          p.y = 1 * this.cellSize + this.offsetY;
          if (window.soundEngine) window.soundEngine.playHit();
          this.updateHUD();

          if (this.lives <= 0) {
            this.stop();
            if (this.onDefeat) this.onDefeat();
            return;
          }
        }
      }
    }
  }

  continueEndless() {
    this.isEndlessMode = true;
    this.start();
  }

  canMove(px, py, dx, dy, speed, objSize = 26) {
    const testX = px + dx * speed;
    const testY = py + dy * speed;
    const padding = 4;

    const corners = [
      { x: testX + padding, y: testY + padding },
      { x: testX + objSize - padding, y: testY + padding },
      { x: testX + padding, y: testY + objSize - padding },
      { x: testX + objSize - padding, y: testY + objSize - padding }
    ];

    for (let c of corners) {
      const col = Math.floor((c.x - this.offsetX) / this.cellSize);
      const row = Math.floor((c.y - this.offsetY) / this.cellSize);

      if (row < 0 || row >= this.gridRows || col < 0 || col >= this.gridCols) return false;
      if (this.mazeMap[row][col] === 1) return false;
    }
    return true;
  }

  updateHUD() {
    const scoreEl = document.getElementById('web-score');
    const itemsEl = document.getElementById('web-items-left');
    const livesEl = document.getElementById('web-lives');

    if (scoreEl) scoreEl.textContent = this.score.toString().padStart(4, '0');
    if (itemsEl) itemsEl.textContent = `${this.collectedItems} / ${this.targetItems}`;
    if (livesEl) livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives));
  }

  render() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Deep Dark Grid Background
    this.ctx.fillStyle = '#090d16';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Render High-Contrast Maze Walls (#0f172a solid navy, #00f0ff neon cyan outline)
    for (let r = 0; r < this.gridRows; r++) {
      for (let c = 0; c < this.gridCols; c++) {
        const x = c * this.cellSize + this.offsetX;
        const y = r * this.cellSize + this.offsetY;

        if (this.mazeMap[r][c] === 1) {
          // Solid Wall Fill
          this.ctx.fillStyle = '#0f172a';
          this.ctx.fillRect(x, y, this.cellSize, this.cellSize);

          // Bold Neon Cyan Border
          this.ctx.strokeStyle = '#00f0ff';
          this.ctx.lineWidth = 2.5;
          this.ctx.strokeRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);

          // Inner Specular
          this.ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
          this.ctx.fillRect(x + 4, y + 4, this.cellSize - 8, 4);
        }
      }
    }

    // Render HTML/CSS/JS Tech Badges
    for (let item of this.items) {
      if (!item.collected) {
        if (item.type === 'H') PixelSprites.drawHTMLIcon(this.ctx, item.x, item.y, item.size);
        else if (item.type === 'C') PixelSprites.drawCSSIcon(this.ctx, item.x, item.y, item.size);
        else PixelSprites.drawJSIcon(this.ctx, item.x, item.y, item.size);
      }
    }

    // Render AI Enemy Bugs & Ghosts
    const animFrame = Math.floor(Date.now() / 200);
    for (let g of this.ghosts) {
      if (g.type === 'ghost') {
        PixelSprites.drawGhostMonster(this.ctx, g.x, g.y, 24);
      } else {
        PixelSprites.drawBugMonster(this.ctx, g.x, g.y, 24, animFrame);
      }
    }

    // Render Player Character (Coral Horned Rune Knight)
    const p = this.player;
    if (p.invincibleTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0) {
      // Invincibility flash
    } else {
      PixelSprites.drawPlayer(this.ctx, p.x, p.y, p.size, p.size, p.direction, animFrame);
    }
  }
}

window.WebDevPacman = WebDevPacman;
