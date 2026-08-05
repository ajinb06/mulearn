/* ==========================================================================
   μLearn SBC Input Controller (Unified Keyboard & Touch D-Pad Manager)
   Prevents duplicate listener accumulation and standardizes mobile touch controls.
   ========================================================================== */

class InputManager {
  constructor() {
    this.keys = {};
    this.pressedThisFrame = {};
    this.bound = false;
  }

  init() {
    if (this.bound) return;
    this.bound = true;

    // Keyboard Listeners (Bound ONCE Globally)
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (!this.keys[k]) {
        this.pressedThisFrame[k] = true;
      }
      this.keys[k] = true;
      if (k === ' ') {
        if (!this.keys['space']) this.pressedThisFrame['space'] = true;
        this.keys['space'] = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = false;
      if (k === ' ') this.keys['space'] = false;
    });

    // Touch D-Pad Buttons Wiring
    this.bindTouchButton('touch-up', 'w', 'arrowup');
    this.bindTouchButton('touch-left', 'a', 'arrowleft');
    this.bindTouchButton('touch-right', 'd', 'arrowright');
    this.bindTouchButton('touch-down', 's', 'arrowdown');
    this.bindTouchButton('touch-jump', ' ', 'space');
  }

  bindTouchButton(btnId, primaryKey, secondaryKey) {
    const btn = document.getElementById(btnId);
    if (!btn) return;

    const startHandler = (e) => {
      e.preventDefault();
      this.keys[primaryKey] = true;
      this.pressedThisFrame[primaryKey] = true;
      if (secondaryKey) {
        this.keys[secondaryKey] = true;
        this.pressedThisFrame[secondaryKey] = true;
      }
      if (primaryKey === ' ' && window.soundEngine) window.soundEngine.playJump();
    };

    const endHandler = (e) => {
      e.preventDefault();
      this.keys[primaryKey] = false;
      if (secondaryKey) this.keys[secondaryKey] = false;
    };

    btn.addEventListener('touchstart', startHandler, { passive: false });
    btn.addEventListener('touchend', endHandler, { passive: false });
    btn.addEventListener('mousedown', startHandler);
    btn.addEventListener('mouseup', endHandler);
    btn.addEventListener('mouseleave', endHandler);
  }

  isDown(key) {
    return !!this.keys[key.toLowerCase()];
  }

  onPress(key) {
    const k = key.toLowerCase();
    const isPressed = !!this.pressedThisFrame[k];
    if (isPressed) {
      this.pressedThisFrame[k] = false; // consume single frame press
    }
    return isPressed;
  }
}

window.inputManager = new InputManager();
window.inputManager.init();
