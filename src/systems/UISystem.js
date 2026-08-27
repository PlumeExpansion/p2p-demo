export class UISystem {
	constructor(gameEngine) {
		this.game = gameEngine;
		this.hostBtn = document.getElementById('hostBtn');
		this.joinBtn = document.getElementById('joinBtn');
		this.joinIdInput = document.getElementById('joinIdInput');
		this.statusText = document.getElementById('status');

		this.bindEvents();
	}

	bindEvents() {
		this.hostBtn?.addEventListener('click', () => {
			this.game.startHost(
				(id) => {
					console.log(`peer opened, id: ${id}`);
					this.setStatus(`Room opened, ID: ${id}`);
				},
				() => console.log(`connected: ${this.game.network.conn.peer}`),
				() => console.log(`disconnected: ${this.game.network.conn.peer}`)
			);
		});

		this.joinBtn?.addEventListener('click', () => {
			const roomId = this.joinIdInput?.value.trim();
			if (roomId) this.game.startGuest(
				roomId,	
				(id) => {
					console.log(`peer opened, id: ${id}`);
					this.setStatus(`Connected to server, connecting to room...`);
				},
				() => {
					console.log(`connected: ${this.game.network.conn.peer}`);
					this.setStatus(`Connected to room`);
				},
				() => console.log(`disconnected: ${this.game.network.conn.peer}`)
			
			);
		});
	}

	setStatus(msg) {
		if (this.statusText) this.statusText.textContent = msg;
	}
}