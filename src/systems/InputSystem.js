export class InputSystem {
	constructor() {
		this.keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };
		window.addEventListener('keydown', (e) => this.handleKey(e.key, true));
		window.addEventListener('keyup', (e) => this.handleKey(e.key, false));
	}

	handleKey(key, isDown) {
		if (key in this.keys) {
			this.keys[key] = isDown;
		}
	}
}