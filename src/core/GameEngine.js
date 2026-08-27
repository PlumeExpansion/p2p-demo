import { GameState } from './GameState.js';
import { InputSystem } from '../systems/InputSystem.js';
import { RenderSystem } from '../systems/RenderSystem.js';
import { NetworkSystem } from '../systems/NetworkSystem.js';

export class GameEngine {
	constructor() {
		this.state = new GameState();
		this.inputs = new InputSystem();
		this.renderer = new RenderSystem();
		this.network = new NetworkSystem();
		this.isHost = false;
		this.guestInputs = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };
		this.SPEED = 0.15;

		this.renderer.createPlayerMesh('host', 0xff4444);
		this.renderer.createPlayerMesh('guest', 0x4488ff);

		// Initialize background clock worker
		this.ticker = new Worker(new URL('../workers/TickWorker.js', import.meta.url), { type: 'module' });
		this.ticker.onmessage = () => this.tick();
	}

	startHost(onPeerOpen, onConnOpen, onConnClose) {
		this.isHost = true;
		this.network.host(onPeerOpen, onConnOpen, onConnClose);
		this.network.onDataCallback = (data) => {
			if (data.type === 'INPUT') this.guestInputs[data.key] = data.isDown;
		};
	}

	startGuest(hostId, onPeerOpen, onConnOpen, onConnClose) {
		this.isHost = false;
		this.network.join(hostId, onPeerOpen, onConnOpen, onConnClose);
		this.network.onDataCallback = (data) => {
			if (data.type === 'STATE') this.state.players = data.players;
		};
	}

	// Triggered 60 times/sec by the background worker
	tick() {
		if (this.isHost) {
			// 1. Authoritative movement calculations
			if (this.inputs.keys.ArrowLeft) this.state.players.host.x -= this.SPEED;
			if (this.inputs.keys.ArrowRight) this.state.players.host.x += this.SPEED;
			if (this.inputs.keys.ArrowUp) this.state.players.host.z -= this.SPEED;
			if (this.inputs.keys.ArrowDown) this.state.players.host.z += this.SPEED;

			if (this.guestInputs.ArrowLeft) this.state.players.guest.x -= this.SPEED;
			if (this.guestInputs.ArrowRight) this.state.players.guest.x += this.SPEED;
			if (this.guestInputs.ArrowUp) this.state.players.guest.z -= this.SPEED;
			if (this.guestInputs.ArrowDown) this.state.players.guest.z += this.SPEED;

			// 2. Broadcast updated state over PeerJS network
			this.network.send({ type: 'STATE', players: this.state.players });
		} else {
			// Send local inputs to host
			for (const [key, isDown] of Object.entries(this.inputs.keys)) {
				this.network.send({ type: 'INPUT', key, isDown });
			}
		}
	}

	// Pure rendering loop tied to display refresh rate
	loop() {
		const renderLoop = () => {
			requestAnimationFrame(renderLoop);
			this.renderer.sync(this.state);
			this.renderer.render();
		};

		renderLoop();
	}
}