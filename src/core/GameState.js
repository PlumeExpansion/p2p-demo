export class GameState {
	constructor() {
		this.players = {
			host: { x: -5, z: 0 },
			guest: { x: 5, z: 0 }
		};
	}

	// updatePlayer(role, x, z) {
	// 	this.players[role].x = x;
	// 	this.players[role].z = z;
	// }
}