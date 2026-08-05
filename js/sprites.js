/* ==========================================================================
   μLearn SBC - Pixel Sprites Engine
   Indie 16-Bit Graphics, Mentor Pixel Portrait, Animated Coins & Tilesets
   ========================================================================== */

const PixelSprites = {
  // 1. CORAL HORNED RUNE KNIGHT PLAYER (Width: 32, Height: 32)
  drawPlayer(ctx, x, y, width = 32, height = 32, direction = 'right', animFrame = 0) {
    ctx.save();
    
    // Floating Winged Shadow Companion Above Head
    const floatOffset = Math.sin(Date.now() / 250) * 3;
    const compX = x + width / 2;
    const compY = y - 10 + floatOffset;

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(compX, compY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(compX - 6, compY - 1, 3, 0, Math.PI * 2);
    ctx.arc(compX + 6, compY - 1, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(compX - 1, compY - 1, 2, 2);

    // Body Direction Flip
    if (direction === 'left') {
      ctx.translate(x + width, y);
      ctx.scale(-1, 1);
      x = 0; y = 0;
    }

    // Rune Cloak (Off-white / Slate)
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(x + 6, y + 10, 20, 20);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 4, y + 12, 4, 16);

    // Coral Devil Horns
    ctx.fillStyle = '#e65c65';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 10);
    ctx.lineTo(x + 4, y + 2);
    ctx.lineTo(x + 11, y + 8);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + 24, y + 10);
    ctx.lineTo(x + 28, y + 2);
    ctx.lineTo(x + 21, y + 8);
    ctx.fill();

    // Dark Shadow Head & Face
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 8, y + 8, 16, 14);

    // Glowing Circular Eyes
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.arc(x + 13, y + 14, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 19, y + 14, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Walking Leg Animation
    ctx.fillStyle = '#1e293b';
    const legOffset = (animFrame % 2 === 0) ? 2 : -2;
    ctx.fillRect(x + 8, y + 28, 6, 4 + legOffset);
    ctx.fillRect(x + 18, y + 28, 6, 4 - legOffset);

    ctx.restore();
  },

  // 2. 16-BIT PIXEL MENTOR PORTRAIT (For Stardew Valley / Pokémon Dialogue Box)
  drawPixelMentorPortrait(ctx, x, y, size = 80) {
    ctx.save();
    
    // Background Frame Fill
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, y, size, size);

    // Maroon Shirt / Shoulders
    ctx.fillStyle = '#800f2f';
    ctx.fillRect(x + 10, y + 55, 60, 25);
    ctx.fillStyle = '#54091e';
    ctx.fillRect(x + 25, y + 55, 30, 25); // Collar detail

    // Neck
    ctx.fillStyle = '#d99b70';
    ctx.fillRect(x + 30, y + 45, 20, 12);

    // Face / Skin
    ctx.fillStyle = '#e8a97c';
    ctx.fillRect(x + 22, y + 20, 36, 30);

    // Wavy Dark Hair
    ctx.fillStyle = '#1a1110';
    ctx.fillRect(x + 18, y + 10, 44, 16);
    ctx.fillRect(x + 14, y + 14, 10, 24); // Side hair left
    ctx.fillRect(x + 56, y + 14, 10, 24); // Side hair right
    ctx.fillRect(x + 26, y + 8, 28, 6);   // Top volume wave

    // Eyes
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(x + 28, y + 26, 6, 6);
    ctx.fillRect(x + 46, y + 26, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 30, y + 26, 2, 2);
    ctx.fillRect(x + 48, y + 26, 2, 2);

    // Eyebrows
    ctx.fillStyle = '#1a1110';
    ctx.fillRect(x + 26, y + 22, 10, 3);
    ctx.fillRect(x + 44, y + 22, 10, 3);

    // Beard & Mustache
    ctx.fillStyle = '#241715';
    ctx.fillRect(x + 28, y + 36, 24, 4); // Mustache
    ctx.fillRect(x + 26, y + 40, 28, 8); // Beard wrap around chin

    // Subtle Friendly Smile Accent
    ctx.fillStyle = '#d99b70';
    ctx.fillRect(x + 36, y + 38, 8, 2);

    ctx.restore();
  },

  // 3. ANIMATED 8-BIT GOLD COIN (Platformer Collectible)
  drawAnimatedCoin(ctx, x, y, size = 20, animFrame = 0) {
    ctx.save();
    const step = animFrame % 4;
    let widthScale = 1;
    if (step === 1 || step === 3) widthScale = 0.6;
    if (step === 2) widthScale = 0.2;

    const coinW = size * widthScale;
    const coinX = x + (size - coinW) / 2;

    // Gold Outer Rim
    ctx.fillStyle = '#ffcb47';
    ctx.fillRect(coinX, y, coinW, size);

    // Darker Gold Inner Specular
    ctx.fillStyle = '#ffe596';
    ctx.fillRect(coinX + coinW * 0.2, y + size * 0.15, coinW * 0.6, size * 0.7);

    ctx.fillStyle = '#c69214';
    ctx.strokeRect(coinX, y, coinW, size);

    ctx.restore();
  },

  // 4. RICH 16-BIT GRASS EARTH PLATFORM TILE
  drawGrassTile(ctx, x, y, width, height) {
    ctx.save();
    
    // Earth Base
    ctx.fillStyle = '#3a2218';
    ctx.fillRect(x, y, width, height);
    
    // Top Grass Fringe
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x, y, width, 8);

    ctx.fillStyle = '#15803d';
    ctx.fillRect(x, y + 8, width, 4);

    // Earth Texture Details
    ctx.fillStyle = '#24140e';
    for (let i = 4; i < width; i += 16) {
      ctx.fillRect(x + i, y + 16, 6, 6);
    }

    ctx.restore();
  },

  // 5. WOODEN BRIDGE PLATFORM TILE
  drawWoodPlatform(ctx, x, y, width, height) {
    ctx.save();

    ctx.fillStyle = '#8c5638';
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = '#5c3826';
    ctx.fillRect(x, y + height - 4, width, 4);
    ctx.fillRect(x, y, width, 2);

    ctx.fillStyle = '#24140e';
    for (let i = 0; i < width; i += 24) {
      ctx.fillRect(x + i, y, 2, height);
    }

    ctx.restore();
  },

  // 6. TECH BADGE ICONS FOR WEB MAZE (HTML, CSS, JS)
  drawHTMLIcon(ctx, x, y, size = 24) {
    ctx.fillStyle = '#e44d26';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('H', x + 7, y + 16);
  },

  drawCSSIcon(ctx, x, y, size = 24) {
    ctx.fillStyle = '#264de4';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('C', x + 7, y + 16);
  },

  drawJSIcon(ctx, x, y, size = 24) {
    ctx.fillStyle = '#f7df1e';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('JS', x + 4, y + 16);
  },

  // 7. GHOST & BUG MONSTERS
  drawBugMonster(ctx, x, y, size = 24, animFrame = 0) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 2, y + 4, size - 4, size - 8);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 5, y + 8, 4, 4);
    ctx.fillRect(x + 15, y + 8, 4, 4);
  },

  drawGhostMonster(ctx, x, y, size = 24) {
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 5, y + 6, 5, 5);
    ctx.fillRect(x + 14, y + 6, 5, 5);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 7, y + 8, 3, 3);
    ctx.fillRect(x + 16, y + 8, 3, 3);
  }
};

window.PixelSprites = PixelSprites;
