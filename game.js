const SPEED = 0.15;

const NetworkSystem = window.GameNetwork;
const SceneSystem = window.SceneSystem;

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

NetworkSystem.init({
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

SceneSystem.init(players);

hostBtn.addEventListener('click', () => {
  NetworkSystem.hostGame();
});

joinBtn.addEventListener('click', () => {
  const hostId = joinIdInput.value.trim();
  if (!hostId) {
   alert('Please enter a Host ID');
   return;
  }

  NetworkSystem.joinGame(hostId);
});

window.addEventListener('keydown', (event) => handleKeyChange(event.code, true));
window.addEventListener('keyup', (event) => handleKeyChange(event.code, false));

function handleKeyChange(key, isDown) {
  if (!Object.prototype.hasOwnProperty.call(keyboardState, key)) {
   return;
  }

  keyboardState[key] = isDown;

  if (!NetworkSystem.isHost && NetworkSystem.conn && NetworkSystem.conn.open) {
   NetworkSystem.sendInput(key, isDown);
  }
}

function animate() {
  requestAnimationFrame(animate);

  if (NetworkSystem.isHost) {
   if (keyboardState.ArrowLeft) players.host.x -= SPEED;
   if (keyboardState.ArrowRight) players.host.x += SPEED;
   if (keyboardState.ArrowUp) players.host.z -= SPEED;
   if (keyboardState.ArrowDown) players.host.z += SPEED;

   if (NetworkSystem.guestInputs.ArrowLeft) players.guest.x -= SPEED;
   if (NetworkSystem.guestInputs.ArrowRight) players.guest.x += SPEED;
   if (NetworkSystem.guestInputs.ArrowUp) players.guest.z -= SPEED;
   if (NetworkSystem.guestInputs.ArrowDown) players.guest.z += SPEED;

   NetworkSystem.sendState({
     type: 'STATE',
     host: { x: players.host.x, z: players.host.z },
     guest: { x: players.guest.x, z: players.guest.z }
   });
  }

  SceneSystem.updatePlayerMeshes();
  SceneSystem.render();
}

animate();