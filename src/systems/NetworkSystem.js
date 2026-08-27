import { Peer } from 'peerjs';

export class NetworkSystem {
	constructor() {
		this.peer = null;
		this.conn = null;
		this.onDataCallback = null;
	}

	host(onPeerOpen, onConnOpen, onConnClose) {
		this.peer = new Peer();
		this.peer.on('open', (id) => onPeerOpen?.(id));
		this.peer.on('connection', (conn) => {
			this.conn = conn;
			this.setupListeners(onConnOpen, onConnClose);
			// onPeerOpen?.();
		});
	}

	join(hostId, onPeerOpen, onConnOpen, onConnClose) {
		this.peer = new Peer();
		this.peer.on('open', (id) => {
			this.conn = this.peer.connect(hostId);
			this.setupListeners(onConnOpen, onConnClose);
			onPeerOpen?.(id);
		});
	}

	setupListeners(onOpen, onClose) {
		this.conn.on('data', (data) => {
			this.onDataCallback?.(data);
		});
		this.conn.on('open', () => onOpen?.());
		this.conn.on('close', () => onClose?.());
	}

	send(payload) {
		if (this.conn?.open) {
			this.conn.send(payload);
		}
	}
}