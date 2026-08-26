(function () {
  const NetworkSystem = {
    peer: null,
    conn: null,
    isHost: false,
    guestInputs: {
      ArrowUp: false,
      ArrowDown: false,
      ArrowLeft: false,
      ArrowRight: false
    },
    listeners: {
      onStatus: null,
      onState: null
    },

    init(options = {}) {
      Object.assign(this.listeners, options);
    },

    setStatus(message) {
      if (this.listeners.onStatus) {
        this.listeners.onStatus(message);
      }
    },

    hostGame() {
      this.isHost = true;
      this.peer = new Peer();

      this.peer.on('open', (id) => {
        this.setStatus(`Hosting! Share ID: ${id}`);
      });

      this.peer.on('connection', (connection) => {
        this.conn = connection;
        this.setupConnection();
        this.setStatus('Player 2 connected! Playing game...');
      });
    },

    joinGame(hostId) {
      if (!hostId) {
        return false;
      }

      this.isHost = false;
      this.peer = new Peer();

      this.peer.on('open', () => {
        this.conn = this.peer.connect(hostId);
        this.setupConnection();
        this.setStatus('Connecting to Host...');
      });

      return true;
    },

    setupConnection() {
      if (!this.conn) {
        return;
      }

      this.conn.on('open', () => {
        this.setStatus('Connected! Use Arrow Keys to move in 3D.');
      });

      this.conn.on('data', (data) => {
        if (this.isHost) {
          if (data.type === 'INPUT') {
            this.guestInputs[data.key] = data.isDown;
          }
        } else if (data.type === 'STATE' && this.listeners.onState) {
          this.listeners.onState(data);
        }
      });
    },

    sendInput(key, isDown) {
      if (this.conn && this.conn.open) {
        this.conn.send({ type: 'INPUT', key, isDown });
      }
    },

    sendState(state) {
      if (this.conn && this.conn.open) {
        this.conn.send(state);
      }
    }
  };

  window.GameNetwork = NetworkSystem;
})();
