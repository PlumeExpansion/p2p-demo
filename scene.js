(function () {
  const SceneSystem = {
    scene: null,
    camera: null,
    renderer: null,
    players: null,

    init(players) {
      this.players = players;

      if (!this.scene) {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a1a);

        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 15, 15);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(this.renderer.domElement);

        const light = new THREE.DirectionalLight(0xffffff, 1);
        light.position.set(5, 10, 7);
        this.scene.add(light);
        this.scene.add(new THREE.AmbientLight(0x404040));

        const gridHelper = new THREE.GridHelper(30, 30);
        this.scene.add(gridHelper);
      }

      const sphereGeometry = new THREE.SphereGeometry(0.8, 32, 32);
      this.players.host.mesh = new THREE.Mesh(
        sphereGeometry,
        new THREE.MeshStandardMaterial({ color: 0xff4444 })
      );
      this.players.guest.mesh = new THREE.Mesh(
        sphereGeometry,
        new THREE.MeshStandardMaterial({ color: 0x4488ff })
      );

      this.scene.add(this.players.host.mesh);
      this.scene.add(this.players.guest.mesh);

      window.addEventListener('resize', () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });
    },

    updatePlayerMeshes() {
      if (!this.players || !this.players.host.mesh || !this.players.guest.mesh) {
        return;
      }

      this.players.host.mesh.position.set(this.players.host.x, 0.8, this.players.host.z);
      this.players.guest.mesh.position.set(this.players.guest.x, 0.8, this.players.guest.z);
    },

    render() {
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    }
  };

  window.SceneSystem = SceneSystem;
})();
