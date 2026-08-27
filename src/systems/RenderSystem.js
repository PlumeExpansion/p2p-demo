import * as THREE from 'three';

export class RenderSystem {
	constructor(container = document.body) {
		this.scene = new THREE.Scene();
		this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
		this.renderer = new THREE.WebGLRenderer({ antialias: true });
		this.meshes = new Map();

		this.initScene(container);
	}

	initScene(container) {
		this.camera.position.set(0, 15, 15);
		this.camera.lookAt(0, 0, 0);
		this.renderer.setSize(window.innerWidth, window.innerHeight);
		container.appendChild(this.renderer.domElement);

		const light = new THREE.DirectionalLight(0xffffff, 1);
		light.position.set(5, 10, 7);
		this.scene.add(light, new THREE.AmbientLight(0x404040), new THREE.GridHelper(30, 30));

		window.addEventListener('resize', () => {
			this.camera.aspect = window.innerWidth / window.innerHeight;
			this.camera.updateProjectionMatrix();
			this.renderer.setSize(window.innerWidth, window.innerHeight);
		});
	}

	createPlayerMesh(id, color) {
		const mesh = new THREE.Mesh(
			new THREE.SphereGeometry(0.8, 32, 32),
			new THREE.MeshStandardMaterial({ color })
		);
		this.scene.add(mesh);
		this.meshes.set(id, mesh);
	}

	sync(gameState) {
		for (const [id, data] of Object.entries(gameState.players)) {
			const mesh = this.meshes.get(id);
			if (mesh) {
				mesh.position.set(data.x, 0.8, data.z);
			}
		}
	}

	render() {
		this.renderer.render(this.scene, this.camera);
	}
}