import { createAudio } from './audio-tones.js';
import { createGame, setupShot, updateGame } from './game-state.js';
import { createInput } from './input-controls.js';
import { drawGame } from './render-scene.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

const state = createGame(seed);
if (shot) setupShot(state, shot);

const input = createInput(canvas);
const audio = createAudio();
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  updateGame(state, input, dt, audio);
  drawGame(ctx, state);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
