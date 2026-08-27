import { GameEngine } from './core/GameEngine.js';
import { UISystem } from './systems/UISystem.js';

document.addEventListener('DOMContentLoaded', () => {
	const game = new GameEngine();
	const ui = new UISystem(game);
	ui.setStatus("Waiting for action...");

	game.loop();
});