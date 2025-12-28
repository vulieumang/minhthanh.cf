/**
 * 2D Racing Game - Mario Style with Neon Effects
 * Hot Wheels inspired racing game
 */

class NeonRacingGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');

        this.canvas.width = 800;
        this.canvas.height = 400;
        this.canvas.style.width = '100%';
        this.canvas.style.height = 'auto';
        this.canvas.style.borderRadius = '10px';
        this.canvas.style.background = '#0a0a1a';

        this.container.appendChild(this.canvas);

        // Game state
        this.player = {
            x: 100,
            y: 250,
            width: 60,
            height: 30,
            velocityY: 0,
            velocityX: 0,
            isJumping: false,
            color: '#ff1493', // Hot pink
            selectedCar: 0
        };

        // Hot Wheels car designs
        this.carDesigns = [
            { name: 'Speed Demon', color: '#ff1493', accentColor: '#ff69b4' },
            { name: 'Neon Racer', color: '#00ffff', accentColor: '#0080ff' },
            { name: 'Flame Runner', color: '#ff4500', accentColor: '#ffd700' },
            { name: 'Electric Storm', color: '#9d00ff', accentColor: '#ff00ff' }
        ];

        this.obstacles = [];
        this.coins = [];
        this.particles = [];
        this.score = 0;
        this.speed = 5;
        this.gameRunning = false;
        this.gravity = 0.6;
        this.jumpPower = -12;

        this.keys = {
            up: false,
            down: false,
            space: false
        };

        this.init();
    }

    init() {
        this.setupControls();
        this.createUI();
        this.animate();
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                e.preventDefault(); // Ngăn trình duyệt cuộn lên
                this.keys.up = true;
                if (!this.player.isJumping && this.gameRunning) {
                    this.player.velocityY = this.jumpPower;
                    this.player.isJumping = true;
                    this.createJumpParticles();
                }
            }
            if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
                e.preventDefault(); // Ngăn trình duyệt cuộn xuống
                this.keys.down = true;
            }
            if (e.key === ' ') {
                e.preventDefault();
                this.toggleGame();
            }
            if (e.key >= '1' && e.key <= '4' && !this.gameRunning) {
                this.player.selectedCar = parseInt(e.key) - 1;
                this.updateCarSelection();
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.keys.up = false;
            if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.keys.down = false;
        });
    }

    createUI() {
        const uiDiv = document.createElement('div');
        uiDiv.id = 'neon-game-ui';
        uiDiv.style.cssText = `
            position: absolute;
            top: 10px;
            left: 10px;
            color: #00ffff;
            font-size: 20px;
            font-weight: bold;
            font-family: 'Inter', sans-serif;
            text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff;
        `;
        uiDiv.innerHTML = `
            <div>🏆 Điểm: <span id="neon-score">0</span></div>
            <div style="font-size: 12px; margin-top: 10px; color: #ff69b4; text-shadow: 0 0 10px #ff69b4;">
                ↑ hoặc W: Nhảy<br>
                Space: Bắt đầu/Tạm dừng<br>
                1-4: Chọn xe Hot Wheels
            </div>
            <div id="car-selector" style="margin-top: 15px; font-size: 14px;">
                <div style="color: #ffd700; text-shadow: 0 0 10px #ffd700;">Chọn xe của bạn:</div>
            </div>
        `;
        this.container.appendChild(uiDiv);
        this.updateCarSelection();
    }

    updateCarSelection() {
        const selector = document.getElementById('car-selector');
        if (!selector) return;

        let html = '<div style="color: #ffd700; text-shadow: 0 0 10px #ffd700;">Chọn xe của bạn:</div>';
        this.carDesigns.forEach((car, i) => {
            const selected = i === this.player.selectedCar ? '▶ ' : '  ';
            const color = i === this.player.selectedCar ? car.color : '#888';
            html += `<div style="color: ${color}; text-shadow: 0 0 10px ${color};">${selected}${i + 1}. ${car.name}</div>`;
        });
        selector.innerHTML = html;

        const currentCar = this.carDesigns[this.player.selectedCar];
        this.player.color = currentCar.color;
    }

    toggleGame() {
        this.gameRunning = !this.gameRunning;
        if (this.gameRunning && this.obstacles.length === 0) {
            this.startGame();
        }
    }

    startGame() {
        this.score = 0;
        this.speed = 5;
        this.obstacles = [];
        this.coins = [];
        this.particles = [];
        this.player.y = 250;
        this.player.velocityY = 0;
        this.gameRunning = true;
    }

    createObstacle() {
        const height = 40 + Math.random() * 40;
        this.obstacles.push({
            x: this.canvas.width,
            y: this.canvas.height - 100 - height,
            width: 30,
            height: height,
            color: '#ff00ff'
        });
    }

    createCoin() {
        this.coins.push({
            x: this.canvas.width,
            y: 150 + Math.random() * 100,
            radius: 12,
            collected: false
        });
    }

    createJumpParticles() {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: this.player.x,
                y: this.player.y + this.player.height,
                velocityX: -Math.random() * 3 - 2,
                velocityY: Math.random() * 2 - 1,
                life: 30,
                color: this.player.color
            });
        }
    }

    createCollectParticles(x, y) {
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                x: x,
                y: y,
                velocityX: (Math.random() - 0.5) * 5,
                velocityY: (Math.random() - 0.5) * 5,
                life: 20,
                color: '#ffd700'
            });
        }
    }

    drawNeonCar() {
        const car = this.carDesigns[this.player.selectedCar];
        const ctx = this.ctx;

        // Neon glow effect
        ctx.shadowBlur = 20;
        ctx.shadowColor = car.color;

        // Car body
        ctx.fillStyle = car.color;
        ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);

        // Accent stripe
        ctx.fillStyle = car.accentColor;
        ctx.fillRect(this.player.x, this.player.y + 10, this.player.width, 10);

        // Wheels with glow
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.player.x + 15, this.player.y + this.player.height, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.player.x + this.player.width - 15, this.player.y + this.player.height, 8, 0, Math.PI * 2);
        ctx.fill();

        // Wheel glow
        ctx.strokeStyle = car.accentColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.player.x + 15, this.player.y + this.player.height, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(this.player.x + this.player.width - 15, this.player.y + this.player.height, 8, 0, Math.PI * 2);
        ctx.stroke();

        ctx.shadowBlur = 0;
    }

    drawNeonObstacle(obs) {
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = obs.color;
        this.ctx.fillStyle = obs.color;
        this.ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        // Inner glow
        this.ctx.fillStyle = '#ff69ff';
        this.ctx.fillRect(obs.x + 5, obs.y + 5, obs.width - 10, obs.height - 10);

        this.ctx.shadowBlur = 0;
    }

    drawNeonCoin(coin) {
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#ffd700';

        this.ctx.fillStyle = '#ffd700';
        this.ctx.beginPath();
        this.ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#ffed4e';
        this.ctx.beginPath();
        this.ctx.arc(coin.x, coin.y, coin.radius - 4, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.shadowBlur = 0;
    }

    drawNeonGround() {
        const groundY = this.canvas.height - 100;

        // Neon grid lines
        this.ctx.strokeStyle = '#00ffff';
        this.ctx.lineWidth = 2;
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#00ffff';

        // Horizontal lines
        for (let i = 0; i < 5; i++) {
            const y = groundY + i * 20;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        // Vertical lines (moving)
        const offset = (Date.now() / 20) % 40;
        for (let i = -1; i < this.canvas.width / 40 + 1; i++) {
            const x = i * 40 - offset;
            this.ctx.beginPath();
            this.ctx.moveTo(x, groundY);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        this.ctx.shadowBlur = 0;
    }

    updateGame() {
        if (!this.gameRunning) return;

        // Physics
        this.player.velocityY += this.gravity;
        this.player.y += this.player.velocityY;

        // Ground collision
        const groundY = this.canvas.height - 100 - this.player.height;
        if (this.player.y >= groundY) {
            this.player.y = groundY;
            this.player.velocityY = 0;
            this.player.isJumping = false;
        }

        // Spawn obstacles and coins
        if (Math.random() < 0.015) this.createObstacle();
        if (Math.random() < 0.01) this.createCoin();

        // Update obstacles
        this.obstacles.forEach((obs, index) => {
            obs.x -= this.speed;

            if (obs.x + obs.width < 0) {
                this.obstacles.splice(index, 1);
                this.score += 10;
                document.getElementById('neon-score').textContent = this.score;
            }

            // Collision detection
            if (this.player.x < obs.x + obs.width &&
                this.player.x + this.player.width > obs.x &&
                this.player.y < obs.y + obs.height &&
                this.player.y + this.player.height > obs.y) {
                this.gameOver();
            }
        });

        // Update coins
        this.coins.forEach((coin, index) => {
            coin.x -= this.speed;

            if (coin.x < -20) {
                this.coins.splice(index, 1);
            }

            // Coin collection
            const dx = this.player.x + this.player.width / 2 - coin.x;
            const dy = this.player.y + this.player.height / 2 - coin.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < this.player.width / 2 + coin.radius && !coin.collected) {
                coin.collected = true;
                this.score += 50;
                document.getElementById('neon-score').textContent = this.score;
                this.createCollectParticles(coin.x, coin.y);
                this.coins.splice(index, 1);
            }
        });

        // Update particles
        this.particles.forEach((p, index) => {
            p.x += p.velocityX;
            p.y += p.velocityY;
            p.life--;
            if (p.life <= 0) {
                this.particles.splice(index, 1);
            }
        });

        // Increase difficulty
        if (this.score % 100 === 0 && this.score > 0) {
            this.speed = Math.min(this.speed + 0.1, 10);
        }
    }

    gameOver() {
        this.gameRunning = false;
        setTimeout(() => {
            alert(`🏁 Game Over!\n\n🏆 Điểm của bạn: ${this.score}\n🚗 Xe: ${this.carDesigns[this.player.selectedCar].name}\n\nNhấn Space để chơi lại!`);
        }, 100);

        this.obstacles = [];
        this.coins = [];
        this.player.y = 250;
        this.player.velocityY = 0;
    }

    draw() {
        // Clear with dark background
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw neon grid ground
        this.drawNeonGround();

        // Draw particles
        this.particles.forEach(p => {
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = p.color;
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life / 30;
            this.ctx.fillRect(p.x, p.y, 4, 4);
            this.ctx.globalAlpha = 1;
            this.ctx.shadowBlur = 0;
        });

        // Draw coins
        this.coins.forEach(coin => this.drawNeonCoin(coin));

        // Draw obstacles
        this.obstacles.forEach(obs => this.drawNeonObstacle(obs));

        // Draw player car
        this.drawNeonCar();

        // Draw start message
        if (!this.gameRunning && this.obstacles.length === 0) {
            this.ctx.fillStyle = '#00ffff';
            this.ctx.font = 'bold 30px Inter';
            this.ctx.textAlign = 'center';
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = '#00ffff';
            this.ctx.fillText('Nhấn SPACE để bắt đầu!', this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.shadowBlur = 0;
            this.ctx.textAlign = 'left';
        }
    }

    animate() {
        this.updateGame();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const oldContainer = document.getElementById('racing-game-container');
    if (oldContainer) {
        // Clear old 3D game
        oldContainer.innerHTML = '';
        new NeonRacingGame('racing-game-container');
    }
});
