import { CANVAS_WIDTH, CANVAS_HEIGHT, GAME_STATES } from './constants.js';
import { Game } from './game.js';
import { UIManager } from './ui.js';
import { IntroCinema } from './intro.js';

const canvas = document.getElementById('game-canvas');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const ui = new UIManager();
const game = new Game(canvas, {
  onStateChange: (state, g) => ui.onStateChange(state, g),
  onHudUpdate: (g) => ui.onHudUpdate(g)
});

const intro = new IntroCinema(() => {
  game.setState(GAME_STATES.MENU);
});

ui.attachGame(game, intro);
game.setState(GAME_STATES.INTRO);
intro.start();

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  game.update(dt);
  game.render();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
