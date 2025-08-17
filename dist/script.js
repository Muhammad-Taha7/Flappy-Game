 class FlappyGame {
            constructor() {
                this.canvas = document.getElementById('gameCanvas');
                this.ctx = this.canvas.getContext('2d');
                this.setupCanvas();
                
                this.gameState = 'start'; // 'start', 'playing', 'gameOver'
                this.score = 0;
                this.bestScore = parseInt(localStorage.getItem('flappyBestScore')) || 0;
                
                this.bird = {
                    x: 100,
                    y: 300,
                    width: 40,
                    height: 30,
                    velocity: 0,
                    gravity: 0.6,
                    jumpPower: -12
                };
                
                this.pipes = [];
                this.pipeWidth = 80;
                this.pipeGap = 200;
                this.pipeSpeed = 3;
                
                this.setupEventListeners();
                this.updateUI();
                this.gameLoop();
            }
            
            setupCanvas() {
                this.canvas.width = window.innerWidth;
                this.canvas.height = window.innerHeight;
            }
            
            setupEventListeners() {
                const startBtn = document.getElementById('startBtn');
                const restartBtn = document.getElementById('restartBtn');
                
                startBtn.addEventListener('click', () => this.startGame());
                restartBtn.addEventListener('click', () => this.restartGame());
                
                document.addEventListener('keydown', (e) => {
                    if (e.code === 'Space') {
                        e.preventDefault();
                        this.handleInput();
                    }
                });
                
                document.addEventListener('click', () => {
                    if (this.gameState === 'playing') {
                        this.handleInput();
                    }
                });
                
                window.addEventListener('resize', () => {
                    this.setupCanvas();
                });
            }
            
            handleInput() {
                if (this.gameState === 'playing') {
                    this.bird.velocity = this.bird.jumpPower;
                }
            }
            
            startGame() {
                this.gameState = 'playing';
                this.score = 0;
                this.bird.y = this.canvas.height / 2;
                this.bird.velocity = 0;
                this.pipes = [];
                this.updateUI();
            }
            
            restartGame() {
                this.startGame();
            }
            
            updateUI() {
                const startScreen = document.getElementById('startScreen');
                const gameOverScreen = document.getElementById('gameOverScreen');
                const scoreDisplay = document.getElementById('scoreDisplay');
                const finalScore = document.getElementById('finalScore');
                const bestScore = document.getElementById('bestScore');
                
                startScreen.classList.toggle('hidden', this.gameState !== 'start');
                gameOverScreen.classList.toggle('hidden', this.gameState !== 'gameOver');
                scoreDisplay.classList.toggle('hidden', this.gameState !== 'playing');
                
                if (this.gameState === 'playing') {
                    scoreDisplay.textContent = this.score;
                }
                
                if (this.gameState === 'gameOver') {
                    finalScore.textContent = `Score: ${this.score}`;
                    bestScore.textContent = `Best: ${this.bestScore}`;
                }
            }
            
            updateBird() {
                this.bird.velocity += this.bird.gravity;
                this.bird.y += this.bird.velocity;
                
                // Keep bird in bounds
                if (this.bird.y < 0) this.bird.y = 0;
                if (this.bird.y + this.bird.height > this.canvas.height) {
                    this.gameOver();
                }
            }
            
            updatePipes() {
                // Add new pipes
                if (this.pipes.length === 0 || this.pipes[this.pipes.length - 1].x < this.canvas.width - 300) {
                    this.addPipe();
                }
                
                // Update pipe positions
                for (let i = this.pipes.length - 1; i >= 0; i--) {
                    const pipe = this.pipes[i];
                    pipe.x -= this.pipeSpeed;
                    
                    // Remove off-screen pipes
                    if (pipe.x + this.pipeWidth < 0) {
                        this.pipes.splice(i, 1);
                    }
                    
                    // Score when passing pipe
                    if (!pipe.scored && pipe.x + this.pipeWidth < this.bird.x) {
                        pipe.scored = true;
                        this.score++;
                        this.updateUI();
                    }
                }
            }
            
            addPipe() {
                const gapY = Math.random() * (this.canvas.height - this.pipeGap - 100) + 50;
                this.pipes.push({
                    x: this.canvas.width,
                    topHeight: gapY,
                    bottomY: gapY + this.pipeGap,
                    scored: false
                });
            }
            
            checkCollisions() {
                for (const pipe of this.pipes) {
                    // Check collision with top pipe
                    if (this.bird.x < pipe.x + this.pipeWidth &&
                        this.bird.x + this.bird.width > pipe.x &&
                        this.bird.y < pipe.topHeight) {
                        this.gameOver();
                        return;
                    }
                    
                    // Check collision with bottom pipe
                    if (this.bird.x < pipe.x + this.pipeWidth &&
                        this.bird.x + this.bird.width > pipe.x &&
                        this.bird.y + this.bird.height > pipe.bottomY) {
                        this.gameOver();
                        return;
                    }
                }
            }
            
            gameOver() {
                this.gameState = 'gameOver';
                if (this.score > this.bestScore) {
                    this.bestScore = this.score;
                    localStorage.setItem('flappyBestScore', this.bestScore);
                }
                this.updateUI();
            }
            
            drawBird() {
                this.ctx.fillStyle = '#facc15'; // yellow-400
                this.ctx.fillRect(this.bird.x, this.bird.y, this.bird.width, this.bird.height);
                
                // Bird eye
                this.ctx.fillStyle = 'black';
                this.ctx.fillRect(this.bird.x + 25, this.bird.y + 8, 6, 6);
                this.ctx.fillStyle = 'white';
                this.ctx.fillRect(this.bird.x + 27, this.bird.y + 10, 2, 2);
                
                // Bird beak
                this.ctx.fillStyle = '#f97316'; // orange-500
                this.ctx.fillRect(this.bird.x + 35, this.bird.y + 12, 8, 6);
            }
            
            drawPipes() {
                this.ctx.fillStyle = '#16a34a'; // green-600
                
                for (const pipe of this.pipes) {
                    // Top pipe
                    this.ctx.fillRect(pipe.x, 0, this.pipeWidth, pipe.topHeight);
                    // Bottom pipe
                    this.ctx.fillRect(pipe.x, pipe.bottomY, this.pipeWidth, this.canvas.height - pipe.bottomY);
                    
                    // Pipe caps
                    this.ctx.fillStyle = '#15803d'; // green-700
                    this.ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, this.pipeWidth + 10, 20);
                    this.ctx.fillRect(pipe.x - 5, pipe.bottomY, this.pipeWidth + 10, 20);
                    this.ctx.fillStyle = '#16a34a'; // green-600
                }
            }
            
            drawBackground() {
                // Sky gradient
                const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
                gradient.addColorStop(0, '#60a5fa'); // blue-400
                gradient.addColorStop(1, '#93c5fd'); // blue-300
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                
                // Clouds
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                this.drawCloud(100, 50, 60);
                this.drawCloud(300, 80, 80);
                this.drawCloud(500, 40, 70);
                this.drawCloud(700, 70, 90);
            }
            
            drawCloud(x, y, size) {
                this.ctx.beginPath();
                this.ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
                this.ctx.arc(x + size * 0.3, y, size * 0.7, 0, Math.PI * 2);
                this.ctx.arc(x + size * 0.6, y, size * 0.5, 0, Math.PI * 2);
                this.ctx.arc(x - size * 0.3, y, size * 0.6, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            render() {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                this.drawBackground();
                
                if (this.gameState === 'playing') {
                    this.drawPipes();
                    this.drawBird();
                }
            }
            
            update() {
                if (this.gameState === 'playing') {
                    this.updateBird();
                    this.updatePipes();
                    this.checkCollisions();
                }
            }
            
            gameLoop() {
                this.update();
                this.render();
                requestAnimationFrame(() => this.gameLoop());
            }
        }
        
        // Start the game when the page loads
        window.addEventListener('load', () => {
            new FlappyGame();
        });