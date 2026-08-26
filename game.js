import { NetworkSystem } from './network.js';
import { SceneSystem } from './scene.js';

const SPEED = 0.15;

const networkSystem = new NetworkSystem();
const sceneSystem = new SceneSystem();

const players = {
	host: { x: -5, z: 0, mesh: null },
	guest: { x: 5, z: 0, mesh: null }
};

const keyboardState = {
	ArrowUp: false,
	ArrowDown: false,
	ArrowLeft: false,
	ArrowRight: false
};

const statusText = document.getElementById('status');
const hostBtn = document.getElementById('hostBtn');
const joinBtn = document.getElementById('joinBtn');
const joinIdInput = document.getElementById('joinIdInput');

networkSystem.init({
	onStatus: (message) => {
		statusText.textContent = message;
	},
	onState: (data) => {
		players.host.x = data.host.x;
		players.host.z = data.host.z;
		players.guest.x = data.guest.x;
		players.guest.z = data.guest.z;
	}
});

sceneSystem.init(players);

hostBtn.addEventListener('click', () => {
	networkSystem.hostGame();
});

joinBtn.addEventListener('click', () => {
	const hostId = joinIdInput.value.trim();
	if (!hostId) {
		alert('Please enter a Host ID');
		return;
	}
	networkSystem.joinGame(hostId);
});

window.addEventListener('keydown', (event) => handleKeyChange(event.key, true));
window.addEventListener('keyup', (event) => handleKeyChange(event.key, false));

function handleKeyChange(key, isDown) {
	if (!Object.prototype.hasOwnProperty.call(keyboardState, key)) return;

	keyboardState[key] = isDown;

	if (!networkSystem.isHost && networkSystem.conn?.open) {
		networkSystem.sendInput(key, isDown);
	}
}

function animate() {
	requestAnimationFrame(animate);

	if (networkSystem.isHost) {
		if (keyboardState.ArrowLeft) players.host.x -= SPEED;
		if (keyboardState.ArrowRight) players.host.x += SPEED;
		if (keyboardState.ArrowUp) players.host.z -= SPEED;
		if (keyboardState.ArrowDown) players.host.z += SPEED;

		if (networkSystem.guestInputs.ArrowLeft) players.guest.x -= SPEED;
		if (networkSystem.guestInputs.ArrowRight) players.guest.x += SPEED;
		if (networkSystem.guestInputs.ArrowUp) players.guest.z -= SPEED;
		if (networkSystem.guestInputs.ArrowDown) players.guest.z += SPEED;

		networkSystem.sendState({
			type: 'STATE',
			host: { x: players.host.x, z: players.host.z },
			guest: { x: players.guest.x, z: players.guest.z }
		});
	}

	sceneSystem.updatePlayerMeshes();
	sceneSystem.render();
}

animate();