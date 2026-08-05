/* ==========================================================================
   μLearn SBC RPG Typewriter Dialogue Engine
   Handles story line dialogues, sound triggers, and line transitions.
   ========================================================================== */

class DialogueEngine {
  constructor() {
    this.dialogueQueue = [
      "Welcome to μLearn Sree Buddha College!",
      "I'm your Lead Developer Mentor at Sree Buddha College of Engineering.",
      "Here, learning isn't just about reading documentation — it's about building & playing!",
      "Explore our Campus Hub to discover the Web Development & Game Development Learning Circles.",
      "Complete their mini-games or fast-track directly to join our official WhatsApp communities!",
      "Are you ready to start your journey?"
    ];
    this.currentLineIdx = 0;
    this.isTyping = false;
    this.typeInterval = null;
    this.onCompleteCallback = null;
  }

  start(lines, onComplete) {
    if (Array.isArray(lines) && lines.length > 0) {
      this.dialogueQueue = lines;
    }
    this.onCompleteCallback = onComplete;
    this.currentLineIdx = 0;
    this.showCurrentLine();
  }

  startSequence(onComplete) {
    this.start(null, onComplete);
  }

  showCurrentLine() {
    if (this.currentLineIdx >= this.dialogueQueue.length) {
      if (this.onCompleteCallback) this.onCompleteCallback();
      return;
    }

    const targetEl = document.getElementById('dialogue-text');
    if (!targetEl) return;

    const lineText = this.dialogueQueue[this.currentLineIdx];
    targetEl.textContent = '';
    this.isTyping = true;

    let charIdx = 0;
    if (this.typeInterval) clearInterval(this.typeInterval);

    this.typeInterval = setInterval(() => {
      if (charIdx < lineText.length) {
        targetEl.textContent += lineText[charIdx];
        if (window.soundEngine && charIdx % 2 === 0) {
          window.soundEngine.playTone(600 + Math.random() * 100, 'square', 0.03, 0, 0.2);
        }
        charIdx++;
      } else {
        this.isTyping = false;
        clearInterval(this.typeInterval);
        this.typeInterval = null;
      }
    }, 30);
  }

  next() {
    if (this.isTyping) {
      // Instant finish line typing
      if (this.typeInterval) clearInterval(this.typeInterval);
      const targetEl = document.getElementById('dialogue-text');
      if (targetEl) targetEl.textContent = this.dialogueQueue[this.currentLineIdx];
      this.isTyping = false;
    } else {
      // Advance to next line
      this.currentLineIdx++;
      this.showCurrentLine();
    }
  }

  nextLine() {
    this.next();
  }

  stop() {
    if (this.typeInterval) clearInterval(this.typeInterval);
    this.isTyping = false;
    if (this.onCompleteCallback) this.onCompleteCallback();
  }

  skipAll() {
    this.stop();
  }
}

window.dialogueEngine = new DialogueEngine();
