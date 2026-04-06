class SoundNotifier {
    constructor() {
        this.AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new this.AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playTone(frequency, type, duration, startTimeOffset = 0, vol=0.5) {
        this.init();
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(frequency, this.ctx.currentTime + startTimeOffset);

        gainNode.gain.setValueAtTime(vol, this.ctx.currentTime + startTimeOffset);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + startTimeOffset + duration);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + startTimeOffset);
        osc.stop(this.ctx.currentTime + startTimeOffset + duration);
    }

    playNewOrder() {
        // Loud double ding for Kitchen
        this.playTone(880, 'sine', 0.5, 0, 0.8);    // A5
        this.playTone(1108.73, 'sine', 0.8, 0.15, 0.8); // C#6
    }

    playStatusUpdate() {
        // Pleasant success chime for Waiters
        this.playTone(523.25, 'sine', 0.3, 0, 0.5);   // C5
        this.playTone(659.25, 'sine', 0.5, 0.1, 0.5); // E5
    }

    playPaymentRequest() {
        // High pitch attention grabber for Cashier
        this.playTone(987.77, 'square', 0.2, 0, 0.3); // B5
        this.playTone(1318.51, 'square', 0.4, 0.2, 0.3); // E6
    }

    globalAlert(orderStatus, userRole) {
        if (!userRole) return;

        switch (orderStatus) {
            case 'SENT_TO_KITCHEN':
                if (userRole === 'kitchen' || userRole === 'admin') {
                    this.playNewOrder();
                }
                break;
            case 'PREPARING':
            case 'READY':
            case 'SERVED':
                if (userRole === 'waiter' || userRole === 'admin') {
                    this.playStatusUpdate();
                }
                break;
            case 'READY_FOR_PAYMENT':
                if (userRole === 'cashier' || userRole === 'admin') {
                    this.playPaymentRequest();
                }
                break;
            default:
                break;
        }
    }
}

const notifier = new SoundNotifier();
export default notifier;
