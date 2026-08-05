/* ==========================================================================
   μLearn SBC Procedural Pixel Sprites Generator
   Featuring the 2D Coral Horned Rune Knight Player Sprite with Shadow Companion!
   ========================================================================== */

const PixelSprites = {
  // Draw 2D Coral Horned Rune Knight Character (with Floating Shadow Companion)
  drawPlayer(ctx, x, y, width = 32, height = 32, direction = 'right', frame = 0) {
    ctx.save();
    ctx.translate(x, y);

    // Flip horizontally if facing left
    if (direction === 'left') {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    const animY = Math.sin(Date.now() / 250) * 1.5;
    const legOffset = (frame % 2 === 0) ? 0 : 2;

    // 1. FLOATING MINI SHADOW COMPANION (Above Head)
    ctx.fillStyle = '#1e1b4b'; // Dark violet shadow
    ctx.beginPath();
    ctx.arc(16, -10 + animY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Companion Wings
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(12, -10 + animY);
    ctx.lineTo(7, -15 + animY);
    ctx.lineTo(14, -8 + animY);
    ctx.moveTo(20, -10 + animY);
    ctx.lineTo(25, -15 + animY);
    ctx.lineTo(18, -8 + animY);
    ctx.fill();

    // Companion Glowing White Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, -11 + animY, 1.5, 2);
    ctx.fillRect(17, -11 + animY, 1.5, 2);

    // 2. CORAL / PINK CURVED DEVIL HORNS (Extending from Sides of Hood)
    ctx.fillStyle = '#e65c65'; // Coral pink
    // Left Curved Horn
    ctx.beginPath();
    ctx.moveTo(6, 6);
    ctx.quadraticCurveTo(-2, 2, -4, -4);
    ctx.quadraticCurveTo(2, -2, 10, 4);
    ctx.fill();
    // Right Curved Horn
    ctx.beginPath();
    ctx.moveTo(26, 6);
    ctx.quadraticCurveTo(34, 2, 36, -4);
    ctx.quadraticCurveTo(30, -2, 22, 4);
    ctx.fill();

    // Horn Shading Accent
    ctx.fillStyle = '#be123c';
    ctx.fillRect(-2, -2, 2, 3);
    ctx.fillRect(32, -2, 2, 3);

    // 3. OFF-WHITE / CREAM HOOD
    ctx.fillStyle = '#f1f5f9'; // Off-white cream
    ctx.beginPath();
    ctx.ellipse(16, 12, 12, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Pointed Hood Peak
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(8, 4);
    ctx.lineTo(16, -3);
    ctx.lineTo(24, 4);
    ctx.closePath();
    ctx.fill();

    // 4. DARK SHADOWED HOOD FACE
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(16, 13, 7.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5. GLOWING CIRCULAR WHITE EYES
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12.5, 13, 2.2, 0, Math.PI * 2);
    ctx.arc(19.5, 13, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 6. REDDISH / CORAL BRAIDED SCARF (Neck)
    ctx.fillStyle = '#be123c';
    ctx.fillRect(8, 18, 16, 5);

    // 7. OFF-WHITE TATTERED CLOAK WITH PURPLE RUNE SWIRLS
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(6, 21);
    ctx.lineTo(26, 21);
    ctx.lineTo(29, 30);
    ctx.lineTo(3, 30);
    ctx.closePath();
    ctx.fill();

    // Purple Swirl Runes on Cloak
    ctx.fillStyle = '#5b21b6';
    ctx.fillRect(8, 23, 3, 3);
    ctx.fillRect(21, 24, 3, 3);
    ctx.fillRect(14, 26, 3, 3);

    // Tattered Bottom Hem
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(3, 29);
    ctx.lineTo(7, 27 + legOffset);
    ctx.lineTo(11, 29);
    ctx.lineTo(16, 27 - legOffset);
    ctx.lineTo(21, 29);
    ctx.lineTo(25, 27 + legOffset);
    ctx.lineTo(29, 29);
    ctx.lineTo(29, 31);
    ctx.lineTo(3, 31);
    ctx.closePath();
    ctx.fill();

    // 8. DARK PURPLE LEGS & BOOTS
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(10, 29 - legOffset, 4, 5);
    ctx.fillRect(18, 29 + legOffset, 4, 5);

    ctx.restore();
  },

  // Draw Custom 2D Mentor Character (Stylish hair, mustache/beard, maroon shirt)
  drawMentor(ctx, x, y, width = 36, height = 44) {
    ctx.save();
    ctx.translate(x, y);

    // Maroon Button-Up Collared Shirt Body
    ctx.fillStyle = '#800f2f'; // Maroon Red
    ctx.fillRect(6, 16, 24, 20);

    // Collar & Buttons Detail
    ctx.fillStyle = '#a4133c';
    ctx.fillRect(16, 16, 4, 20);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(17, 20, 2, 2);
    ctx.fillRect(17, 26, 2, 2);

    // Dark Pants
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(8, 36, 8, 8);
    ctx.fillRect(20, 36, 8, 8);

    // Head / Skin
    ctx.fillStyle = '#c68b59'; // Warm skin tone
    ctx.fillRect(10, 4, 16, 12);

    // Stylish Wavy Dark Hair (Mullet/Volume Hair)
    ctx.fillStyle = '#1a100c';
    ctx.beginPath();
    ctx.arc(18, 5, 10, Math.PI, 0, false); // Hair top volume
    ctx.fillRect(7, 2, 22, 6);
    ctx.fillRect(6, 6, 4, 8);  // Side hair
    ctx.fillRect(26, 6, 4, 8); // Back mullet tail
    ctx.fill();

    // Eyes & Smile
    ctx.fillStyle = '#000000';
    ctx.fillRect(13, 8, 2, 2);
    ctx.fillRect(21, 8, 2, 2);

    // Neat Mustache & Beard
    ctx.fillStyle = '#1a100c';
    ctx.fillRect(13, 12, 10, 2); // Mustache
    ctx.fillRect(14, 14, 8, 2);  // Beard chin

    ctx.restore();
  },

  // Draw HTML5 Icon (Orange Badge)
  drawHTMLIcon(ctx, x, y, size = 24) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#e44d26';
    ctx.fillRect(2, 2, size - 4, size - 4);
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText('H', 6, size - 8);
    ctx.restore();
  },

  // Draw CSS3 Icon (Blue Badge)
  drawCSSIcon(ctx, x, y, size = 24) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#0088cc';
    ctx.fillRect(2, 2, size - 4, size - 4);
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText('C', 6, size - 8);
    ctx.restore();
  },

  // Draw JS Icon (Yellow Badge)
  drawJSIcon(ctx, x, y, size = 24) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#f7df1e';
    ctx.fillRect(2, 2, size - 4, size - 4);
    ctx.fillStyle = '#000000';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText('JS', 4, size - 8);
    ctx.restore();
  },

  // Draw Unity Gem (Glowing Purple Diamond)
  drawUnityGem(ctx, x, y, size = 24) {
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);
    ctx.fillStyle = '#9d4edd';
    ctx.beginPath();
    ctx.moveTo(0, -size / 2);
    ctx.lineTo(size / 2, 0);
    ctx.lineTo(0, size / 2);
    ctx.lineTo(-size / 2, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e0aaff';
    ctx.fillRect(-3, -6, 6, 6);
    ctx.restore();
  },

  // Draw Red Bug Monster
  drawBugMonster(ctx, x, y, size = 24, animFrame = 0) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#d90429';
    ctx.fillRect(4, 6, 16, 14);

    ctx.fillStyle = '#000';
    const legY = (animFrame % 2 === 0) ? 0 : 2;
    ctx.fillRect(0, 8 + legY, 4, 3);
    ctx.fillRect(20, 8 - legY, 4, 3);
    ctx.fillRect(0, 15 - legY, 4, 3);
    ctx.fillRect(20, 15 + legY, 4, 3);

    ctx.fillStyle = '#fff';
    ctx.fillRect(7, 8, 3, 3);
    ctx.fillRect(14, 8, 3, 3);

    ctx.fillStyle = '#d90429';
    ctx.fillRect(6, 2, 2, 4);
    ctx.fillRect(16, 2, 2, 4);

    ctx.restore();
  },

  // Draw 404 Ghost Monster
  drawGhostMonster(ctx, x, y, size = 28) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#00d2ff';
    ctx.beginPath();
    ctx.arc(size / 2, size / 3, size / 3, Math.PI, 0, false);
    ctx.lineTo(size, size - 4);
    ctx.lineTo(size * 0.75, size);
    ctx.lineTo(size * 0.5, size - 4);
    ctx.lineTo(size * 0.25, size);
    ctx.lineTo(0, size - 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 8, 6, 6);
    ctx.fillRect(16, 8, 6, 6);

    ctx.fillStyle = '#000080';
    ctx.fillRect(8, 10, 3, 3);
    ctx.fillRect(18, 10, 3, 3);

    ctx.restore();
  },

  // Draw Finish Gate Flag
  drawFinishGate(ctx, x, y, width = 32, height = 48) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(4, 0, 4, height);

    ctx.fillStyle = '#00d2ff';
    ctx.beginPath();
    ctx.moveTo(8, 4);
    ctx.lineTo(30, 14);
    ctx.lineTo(8, 24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = '12px var(--font-pixel)';
    ctx.fillText('μ', 12, 18);

    ctx.restore();
  }
};

window.PixelSprites = PixelSprites;
