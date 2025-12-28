/**
 * Neon Loop: Hot Wheels Edition
 * Advanced racing game with track loops and lap counting
 */

class NeonLoopGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.setupCanvas();
        this.setupAudio();
        this.setupParticles();
        this.setupGame();
        this.setupControls();
        this.createUI();
        this.generateTrack();
    }

    setupCanvas() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 800;
        this.canvas.height = 600;
        this.canvas.style.width = '100%';
        this.canvas.style.height = 'auto';
        this.canvas.style.borderRadius = '10px';
        this.canvas.style.background = '#050510';
        this.container.appendChild(this.canvas);
    }

    setupAudio() {
        this.audio = {
            ctx: null,
            initialized: false,
            init: function () {
                if (this.initialized) return;
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioContext();
                this.initialized = true;
            },
            playBoost: function () {
                if (!this.initialized) return;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.frequency.setValueAtTime(150, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.5);
                gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
                gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.5);
            }
        };
    }

    setupParticles() {
        this.particles = [];
    }

    setupGame() {
        this.gameState = 'START';
        this.startTime = 0;
        this.laps = 0;
        this.totalLaps = 3;
        this.nextCheckpointIndex = 0;
        this.lastLapTime = 0;
        this.bestLapTime = Infinity;

        this.car = {
            x: 0, y: 0,
            angle: 0,
            speed: 0,
            maxSpeed: 15,
            accel: 0.2,
            friction: 0.97,
            turnSpeed: 0.06,
            boost: 0,
            boosting: false,
            color: '#ff2222'
        };

        this.camera = { x: 0, y: 0 };
        this.trackWidth = 120;
        this.trackPoints = [];
        this.checkpoints = [];
    }

    setupControls() {
        this.keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false, Space: false };

        document.addEventListener('keydown', (e) => {
            if (this.keys.hasOwnProperty(e.code)) {
                e.preventDefault();
                this.keys[e.code] = true;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                this.keys.Space = true;
            }
        });

        document.addEventListener('keyup', (e) => {
            if (this.keys.hasOwnProperty(e.code)) {
                e.preventDefault();
                this.keys[e.code] = false;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                this.keys.Space = false;
            }
        });
    }

    createUI() {
        const uiDiv = document.createElement('div');
        uiDiv.id = 'neon-loop-ui';
        uiDiv.style.cssText = `
            position: absolute;
            top: 10px;
            left: 10px;
            color: #00ffff;
            font-size: 16px;
            font-weight: bold;
            font-family: 'Inter', sans-serif;
            text-shadow: 0 0 10px #00ffff;
            display: none;
        `;
        uiDiv.innerHTML = `
            <div>⏱️ Thời gian: <span id="loop-time">00:00.00</span></div>
            <div>🏁 Vòng: <span id="loop-lap">1/3</span></div>
            <div>⚡ Nitro: <span id="loop-boost">0</span>%</div>
            <div style="font-size: 12px; margin-top: 10px; color: #ff69b4;">
                ↑: Tăng tốc | ↓: Phanh<br>
                ← →: Rẽ | Space: Bắt đầu/Nitro
            </div>
        `;
        this.container.appendChild(uiDiv);

        const startDiv = document.createElement('div');
        startDiv.id = 'neon-loop-start';
        startDiv.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            color: white;
            font-family: 'Inter', sans-serif;
        `;
        startDiv.innerHTML = `
            <h2 style="font-size: 36px; color: #ff6600; text-shadow: 0 0 20px #ff6600; margin-bottom: 20px;">
                NEON LOOP
            </h2>
            <p style="color: #00ffff; margin-bottom: 20px;">Hot Wheels Edition</p>
            <button id="neon-loop-start-btn" style="
                background: linear-gradient(45deg, #ff4400, #ff8800);
                border: none;
                padding: 15px 30px;
                font-size: 18px;
                color: white;
                font-weight: bold;
                cursor: pointer;
                border-radius: 5px;
                box-shadow: 0 0 15px #ff4400;
            ">START ENGINE</button>
        `;
        this.container.appendChild(startDiv);

        document.getElementById('neon-loop-start-btn').addEventListener('click', () => this.startGame());
    }

    generateTrack() {
        // Create a figure-8 loop track
        const centerX = 0;
        const centerY = 0;
        const radius = 400;

        // Generate circular track points
        for (let i = 0; i < 100; i++) {
            const angle = (i / 100) * Math.PI * 2;
            this.trackPoints.push({
                x: centerX + Math.cos(angle) * radius,
                y: centerY + Math.sin(angle) * radius
            });
        }

        // Set checkpoints
        this.checkpoints = [
            this.trackPoints[25],
            this.trackPoints[50],
            this.trackPoints[75],
            this.trackPoints[0]
        ];
    }

    startGame() {
        document.getElementById('neon-loop-start').style.display = 'none';
        document.getElementById('neon-loop-ui').style.display = 'block';
        this.gameState = 'PLAY';
        this.car.x = this.trackPoints[0].x;
        this.car.y = this.trackPoints[0].y;
        this.startTime = Date.now();
        this.lastLapTime = this.startTime;
        this.audio.init();
        this.animate();
    }

    updatePhysics() {
        if (this.gameState !== 'PLAY') return;

        // Controls
        if (this.keys.ArrowUp) this.car.speed += this.car.accel;
        if (this.keys.ArrowDown) this.car.speed -= this.car.accel * 0.5;

        this.car.speed *= this.car.friction;

        // Boost
        if (this.keys.Space && this.car.boost >= 100) {
            this.car.boosting = true;
            this.car.speed += 0.5;
            this.car.boost -= 2;
            this.audio.playBoost();
            if (this.car.boost <= 0) this.car.boosting = false;
        } else {
            this.car.boosting = false;
        }

        // Steering
        if (Math.abs(this.car.speed) > 0.5) {
            if (this.keys.ArrowLeft) this.car.angle -= this.car.turnSpeed;
            if (this.keys.ArrowRight) this.car.angle += this.car.turnSpeed;
        }

        // Drifting builds boost
        if ((this.keys.ArrowLeft || this.keys.ArrowRight) && Math.abs(this.car.speed) > 8) {
            if (this.car.boost < 100) this.car.boost += 0.5;
        }

        // Speed limits
        if (this.car.speed > this.car.maxSpeed) this.car.speed = this.car.maxSpeed;
        if (this.car.speed < -5) this.car.speed = -5;

        // Movement
        this.car.x += Math.cos(this.car.angle) * this.car.speed;
        this.car.y += Math.sin(this.car.angle) * this.car.speed;

        // Checkpoint detection
        const cp = this.checkpoints[this.nextCheckpointIndex];
        const dx = this.car.x - cp.x;
        const dy = this.car.y - cp.y;
        if (dx * dx + dy * dy < 5000) {
            this.nextCheckpointIndex++;
            if (this.nextCheckpointIndex >= this.checkpoints.length) {
                this.completeLap();
            }
        }
    }

    completeLap() {
        this.laps++;
        this.nextCheckpointIndex = 0;

        const now = Date.now();
        const lapTime = now - this.lastLapTime;
        this.lastLapTime = now;

        if (lapTime < this.bestLapTime && this.laps > 1) {
            this.bestLapTime = lapTime;
        }

        if (this.laps > this.totalLaps) {
            this.finishGame();
        }
    }

    finishGame() {
        this.gameState = 'OVER';
        const totalTime = Date.now() - this.startTime;
        alert(`🏁 Hoàn thành!\n\n⏱️ Tổng thời gian: ${this.formatTime(totalTime)}\n🏆 Vòng nhanh nhất: ${this.formatTime(this.bestLapTime)}`);
        location.reload();
    }

    formatTime(ms) {
        const min = Math.floor(ms / 60000);
        const sec = Math.floor((ms % 60000) / 1000);
        const hund = Math.floor((ms % 1000) / 10);
        return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}.${hund.toString().padStart(2, '0')}`;
    }

    updateHUD() {
        if (this.gameState !== 'PLAY') return;

        const elapsed = Date.now() - this.startTime;
        document.getElementById('loop-time').innerText = this.formatTime(elapsed);
        document.getElementById('loop-lap').innerText = `${this.laps}/${this.totalLaps}`;
        document.getElementById('loop-boost').innerText = Math.floor(this.car.boost);
    }

    render() {
        // Clear
        this.ctx.fillStyle = '#050510';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Camera
        this.camera.x = this.car.x - this.canvas.width / 2;
        this.camera.y = this.car.y - this.canvas.height / 2;

        // Draw grid
        this.ctx.strokeStyle = '#2a1a4a';
        this.ctx.lineWidth = 1;
        const gridSize = 50;
        const offsetX = -this.camera.x % gridSize;
        const offsetY = -this.camera.y % gridSize;

        for (let x = offsetX; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = offsetY; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        // Draw track
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#00ffff';
        this.ctx.strokeStyle = '#ff6600';
        this.ctx.lineWidth = this.trackWidth;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        this.ctx.beginPath();
        this.ctx.moveTo(
            this.trackPoints[0].x - this.camera.x,
            this.trackPoints[0].y - this.camera.y
        );
        for (let i = 1; i < this.trackPoints.length; i++) {
            this.ctx.lineTo(
                this.trackPoints[i].x - this.camera.x,
                this.trackPoints[i].y - this.camera.y
            );
        }
        this.ctx.closePath();
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;

        // Draw car
        this.ctx.save();
        this.ctx.translate(this.car.x - this.camera.x, this.car.y - this.camera.y);
        this.ctx.rotate(this.car.angle);

        if (this.car.boosting) {
            this.ctx.shadowColor = '#00ffff';
            this.ctx.shadowBlur = 20;
        }

        this.ctx.fillStyle = this.car.color;
        this.ctx.fillRect(-10, -6, 20, 12);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(-5, -6, 4, 12);
        this.ctx.fillStyle = '#00aaff';
        this.ctx.fillRect(0, -5, 6, 10);

        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }

    animate() {
        if (this.gameState !== 'PLAY') return;

        this.updatePhysics();
        this.updateHUD();
        this.render();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('neon-loop-container')) {
        new NeonLoopGame('neon-loop-container');
    }
});
