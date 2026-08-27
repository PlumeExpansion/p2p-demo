// This worker acts as an un-throttled 60 FPS clock
const TICK_RATE = 1000 / 60;

setInterval(() => {
	self.postMessage('TICK');
}, TICK_RATE);