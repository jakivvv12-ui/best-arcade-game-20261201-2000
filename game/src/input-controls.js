import { VIEW } from './constants.js';

export function createInput(canvas) {
  const keys = new Set();
  const pressedOnce = new Set();
  const pointer = {
    x: VIEW.width / 2,
    y: VIEW.height / 2,
    down: false,
    clicked: false,
  };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    keys.add(event.code);
    if (!event.repeat) pressedOnce.add(event.code);
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = toCanvas(event);
    pointer.x = point.x;
    pointer.y = point.y;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toCanvas(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.down = true;
    pointer.clicked = true;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointerup', () => {
    pointer.down = false;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.down = false;
  });

  return {
    keys,
    pointer,
    axis() {
      let x = 0;
      let y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      const length = Math.hypot(x, y) || 1;
      return { x: x / length, y: y / length };
    },
    wantsFire() {
      return pointer.down || keys.has('Space');
    },
    consumeClick() {
      const clicked = pointer.clicked;
      pointer.clicked = false;
      return clicked;
    },
    consumePressed(code) {
      const pressed = pressedOnce.has(code);
      pressedOnce.delete(code);
      return pressed;
    },
    endFrame() {
      pressedOnce.clear();
      pointer.clicked = false;
    },
  };
}
