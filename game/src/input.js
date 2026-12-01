// input.js — keyboard + mouse, read once per frame by the game loop.
// Arrow keys / WASD steer the ship; Enter/Space start and restart;
// P pauses, M mutes, R restarts instantly. The mouse steers too: moving
// it left or right of the ship pushes the orbit, clicking above the core
// dives one ring in, below it climbs one ring out.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set(); // edge-triggered: consumed once by the loop
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseDown = false;
    this.mouseClicked = false;
    this.canvas = canvas;
    this.onFirstGesture = null; // set by main.js to unlock audio

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        this.keys.add(e.code);
        this.pressed.add(e.code);
      }
      this.unlockAudio();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouseDown = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((e.clientY - rect.top) / rect.height) * canvas.height;
    });
    canvas.addEventListener('mousedown', (e) => {
      this.mouseDown = true;
      this.mouseClicked = true;
      this.unlockAudio();
      e.preventDefault();
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
  }

  unlockAudio() {
    if (this.onFirstGesture) this.onFirstGesture();
  }

  held(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  // True once for the frame after the key went down.
  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  clickConsumed() {
    const clicked = this.mouseClicked;
    this.mouseClicked = false;
    return clicked;
  }

  endFrame() {
    this.pressed.clear();
  }
}
