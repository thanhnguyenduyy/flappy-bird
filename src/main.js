(() => {
    'use strict';

    // =====================================================
    // Theme Color Palettes
    // =====================================================
    const THEMES = {
        classic: {
            name: 'CLASSIC', price: 0, emoji: '🌿', bgType: 'hills',
            day: {
                skyTop: '#4dbbee', skyBottom: '#87ceeb',
                hillBack: '#5c9925', hillFront: '#73bf2e',
                ground: '#de954d', groundTop: '#73bf2e',
                cloud: 'rgba(255, 255, 255, 0.7)',
                pipeBody: '#73bf2e', pipeLight: '#99ff33', pipeDark: '#53800e', pipeBorder: '#000'
            },
            night: {
                skyTop: '#0a0a2a', skyBottom: '#1a1a4a',
                hillBack: '#1a330e', hillFront: '#2d5a1b',
                ground: '#4d2d1a', groundTop: '#2d5a1b',
                cloud: 'rgba(200, 200, 255, 0.3)',
                pipeBody: '#73bf2e', pipeLight: '#99ff33', pipeDark: '#53800e', pipeBorder: '#000'
            }
        },
        city: {
            name: 'CITY', price: 200, emoji: '🏙️', bgType: 'buildings',
            day: {
                skyTop: '#1a3a5a', skyBottom: '#4a7aba', // Deeper blue sky
                hillBack: '#2a5a8e', hillFront: '#3a7aba', // Blue buildings
                ground: '#4a4a4a', groundTop: '#333333',
                cloud: 'rgba(200, 220, 255, 0.5)',
                pipeBody: '#ced4da', pipeLight: '#f8f9fa', pipeDark: '#adb5bd', pipeBorder: '#495057' // Brighter Platinum pipes
            },
            night: {
                skyTop: '#0a1020', skyBottom: '#1a2040',
                hillBack: '#102a4e', hillFront: '#1a3a6e', // Dark blue buildings
                ground: '#2a2a2a', groundTop: '#1a1a1a',
                cloud: 'rgba(100, 150, 255, 0.2)',
                pipeBody: '#6c757d', pipeLight: '#adb5bd', pipeDark: '#343a40', pipeBorder: '#212529'
            }
        },
        desert: {
            name: 'DESERT', price: 100, emoji: '🏜️', bgType: 'dunes',
            day: {
                skyTop: '#e8a020', skyBottom: '#f0c860',
                hillBack: '#c8a040', hillFront: '#d8b850',
                ground: '#e0c070', groundTop: '#c8a040',
                cloud: 'rgba(255, 240, 200, 0.5)',
                pipeBody: '#6d8a4e', pipeLight: '#8da672', pipeDark: '#4d6136', pipeBorder: '#2d3a20' // Cactus green pipes
            },
            night: {
                skyTop: '#1a0a00', skyBottom: '#2a1a0a',
                hillBack: '#3a2a10', hillFront: '#4a3a20',
                ground: '#3a2a10', groundTop: '#4a3a20',
                cloud: 'rgba(180, 150, 100, 0.15)',
                pipeBody: '#4a6332', pipeLight: '#638045', pipeDark: '#2a3d1b', pipeBorder: '#1a2610'
            }
        }
    };

    const BIRD_ROSTER = {
        yellow: { name: 'GOLDY', rarity: 'Common', color: '#FFD700' },
        pink: { name: 'ROSY', rarity: 'Common', color: '#FFB6C1' },
        red: { name: 'REDDY', rarity: 'Rare', color: '#FF4444' },
        blue: { name: 'BLUEY', rarity: 'Rare', color: '#4444FF' },
        neon: { name: 'NEON', rarity: 'Epic', color: '#00ffcc', effect: 'neon' },
        aurora: { name: 'AURORA', rarity: 'Epic', color: '#8a2be2', effect: 'aura' },
        phoenix: { name: 'PHOENIX', rarity: 'Legendary', color: 'rainbow', effect: 'rainbow' },
        galaxy: { name: 'GALAXY', rarity: 'Legendary', color: '#4b0082', effect: 'star' }
    };

    const EGG_PRICE = 50;

    function getRandomBird() {
        const rand = Math.random() * 100;
        let rarity;
        if (rand < 70) rarity = 'Common';
        else if (rand < 90) rarity = 'Rare';
        else if (rand < 98) rarity = 'Epic';
        else rarity = 'Legendary';

        const pool = Object.keys(BIRD_ROSTER).filter(id => BIRD_ROSTER[id].rarity === rarity);
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function getColors() {
        return THEMES[gameState.selectedBackground] || THEMES.classic;
    }

    function hexToRgb(hex) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return { r, g, b };
    }

    function lerpColor(c1, c2, t) {
        if (c1.startsWith('rgba') || c2.startsWith('rgba')) {
            const colors = getColors();
            return t > 0.5 ? colors.night.cloud : colors.day.cloud;
        }
        const rgb1 = hexToRgb(c1);
        const rgb2 = hexToRgb(c2);
        const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * t);
        const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * t);
        const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * t);
        return `rgb(${r},${g},${b})`;
    }

    // =====================================================
    // Game Configuration
    // =====================================================
    let CONFIG = {
        CANVAS_WIDTH: 400,
        CANVAS_HEIGHT: 600,
        GRAVITY: 0.25,
        JUMP_STRENGTH: -4.5,
        PIPE_WIDTH: 60,
        PIPE_GAP: 150,
        PIPE_SPEED: 2.5,
        BIRD_SIZE: 30,
        GROUND_HEIGHT: 100,
        FPS: 60
    };

    // =====================================================
    // Game State
    // =====================================================
    let gameState = {
        currentScreen: 'start',
        score: 0,
        bestScore: 0,
        coins: 0,
        isPaused: false,
        isGameOver: false,
        isMuted: false,
        selectedBird: 'yellow',
        ownedBirds: ['yellow'], // Array of IDs
        selectedBackground: 'classic',
        difficulty: 1,
        pipes: [],
        particles: [],
        clouds: [],
        dayNightCycle: 0, // 0 to 1
        stars: [],
        shootingStars: []
    };

    // =====================================================
    // DOM Elements
    // =====================================================
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d', { alpha: false });

    // Screens
    const screens = {
        start: document.getElementById('startScreen'),
        gameplay: document.getElementById('gameplayScreen'),
        pause: document.getElementById('pauseScreen'),
        gameOver: document.getElementById('gameOverScreen'),
        leaderboard: document.getElementById('leaderboardScreen'),
        shop: document.getElementById('shopScreen'),
        hatch: document.getElementById('hatchResult'),
        nameEntry: document.getElementById('nameEntryScreen')
    };

    // Buttons
    const buttons = {
        play: document.getElementById('playBtn'),
        playAgain: document.getElementById('playAgainBtn'),
        pause: document.getElementById('pauseBtn'),
        resume: document.getElementById('resumeBtn'),
        restart: document.getElementById('restartBtn'),
        home: document.getElementById('homeBtn'),
        homeGameOver: document.getElementById('homeBtnGameOver'),
        backFromLeaderboard: document.getElementById('backFromLeaderboardBtn'),
        backFromShop: document.getElementById('backFromShopBtn'),
        leaderboard: document.getElementById('leaderboardBtn'),
        shop: document.getElementById('shopBtn'),
        mute: document.getElementById('muteBtn'),
        saveScore: document.getElementById('saveScoreBtn')
    };

    // UI Elements
    const uiElements = {
        currentScore: document.getElementById('currentScore'),
        finalScore: document.getElementById('finalScore'),
        bestScore: document.getElementById('bestScore'),
        coinCount: document.getElementById('coinCount'),
        medalDisplay: document.getElementById('medalDisplay'),
        leaderboardList: document.getElementById('leaderboardList'),
        hatchBirdPreview: document.getElementById('hatchBirdPreview'),
        hatchBirdName: document.getElementById('hatchBirdName'),
        hatchBirdRarity: document.getElementById('hatchBirdRarity'),
        birdsGrid: document.getElementById('birdsGrid'),
        backgroundsGrid: document.getElementById('backgroundsGrid'),
        playerNameInput: document.getElementById('playerNameInput'),
        entryScore: document.getElementById('entryScore')
    };

    // =====================================================
    // Bird Class
    // =====================================================
    class Bird {
        constructor() {
            this.reset();
            this.updateSprite();
        }

        updateSprite() {
            const birdData = BIRD_ROSTER[gameState.selectedBird] || BIRD_ROSTER.yellow;
            this.color = birdData.color;
            this.effect = birdData.effect || null;
            this.rarity = birdData.rarity;
        }

        reset() {
            this.x = CONFIG.CANVAS_WIDTH / 4;
            this.y = CONFIG.CANVAS_HEIGHT / 2.5;

            // Proper centering for the Start Screen Preview
            if (gameState.currentScreen === 'start') {
                this.x = CONFIG.CANVAS_WIDTH / 2;
                this.y = 230;
            }

            this.velocity = 0;
            this.rotation = 0;
            this.frame = 0;
            this.frameTimer = 0;
            this.isDying = false;
            this.hasLanded = false;
            this.updateSprite();
        }

        update() {
            if (this.isDying) {
                // Bird is falling after hitting pipe/ceiling
                this.velocity += CONFIG.GRAVITY * 1.2;
                this.y += this.velocity;
                this.rotation = Math.min(this.rotation + 5, 90);

                const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - 12;
                if (this.y >= groundY) {
                    this.y = groundY;
                    this.velocity = 0;
                    if (!this.hasLanded) {
                        this.hasLanded = true;
                        audioSystem.play('ground');
                        // Show game over after landing
                        setTimeout(() => gameOver(), 300);
                    }
                }
                return;
            }
            if (!gameState.isPaused && !gameState.isGameOver) {
                this.velocity += CONFIG.GRAVITY;
                this.y += this.velocity;
                this.rotation = Math.min(Math.max(this.velocity * 4, -20), 90);

                this.frameTimer++;
                if (this.frameTimer > 10) {
                    this.frame = (this.frame + 1) % 3;
                    this.frameTimer = 0;
                }

                // Rainbow Flame Trail Emission for Legendary
                if (this.effect === 'rainbow' && this.frame % 1 === 0) {
                    const colors = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#8B00FF'];
                    const color = colors[Math.floor(Math.random() * colors.length)];
                    gameState.particles.push({
                        x: this.x - 10,
                        y: this.y + (Math.random() * 10 - 5),
                        vx: -1 - Math.random() * 2,
                        vy: Math.random() * 1 - 0.5,
                        life: 1.0,
                        color: color
                    });
                }
            }
        }

        startDying() {
            this.isDying = true;
            this.hasLanded = false;
            this.velocity = -3; // Small bounce up before falling
        }

        jump() {
            if (!gameState.isPaused && !gameState.isGameOver) {
                this.velocity = CONFIG.JUMP_STRENGTH;
                this.createJumpParticles();
                audioSystem.play('wing');
            }
        }

        createJumpParticles() {
            for (let i = 0; i < 5; i++) {
                gameState.particles.push({
                    x: this.x,
                    y: this.y,
                    vx: (Math.random() - 0.5) * 4,
                    vy: Math.random() * 2 + 1,
                    life: 1,
                    color: `hsl(${Math.random() * 60 + 30}, 100%, 50%)`
                });
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);

            // Special Effects Handle
            if (this.effect === 'alpha') ctx.globalAlpha = 0.6;
            if (this.effect === 'glow') {
                ctx.shadowBlur = 15;
                ctx.shadowColor = this.color;
            }
            if (this.effect === 'neon') {
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#00ffcc';
                ctx.strokeStyle = '#00ffcc';
            } else {
                ctx.strokeStyle = '#000';
            }

            ctx.fillStyle = this.color;
            if (this.effect === 'fire') {
                const grad = ctx.createLinearGradient(0, -12, 0, 12);
                grad.addColorStop(0, '#ff4500');
                grad.addColorStop(0.5, '#ff8c00');
                grad.addColorStop(1, '#ffd700');
                ctx.fillStyle = grad;
            } else if (this.effect === 'star') {
                const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 17);
                grad.addColorStop(0, '#4b0082');
                grad.addColorStop(1, '#000033');
                ctx.fillStyle = grad;
            } else if (this.effect === 'rainbow') {
                const grad = ctx.createLinearGradient(-17, 0, 17, 0);
                grad.addColorStop(0, '#FF0000');
                grad.addColorStop(0.2, '#FF7F00');
                grad.addColorStop(0.4, '#FFFF00');
                grad.addColorStop(0.6, '#00FF00');
                grad.addColorStop(0.8, '#0000FF');
                grad.addColorStop(1, '#8B00FF');
                ctx.fillStyle = grad;
            }

            ctx.lineWidth = 2;

            // Pulsing Rainbow Glow for Legendary
            if (this.effect === 'rainbow') {
                const pulse = (Math.sin(this.frame * 0.2) + 1) * 5 + 5;
                ctx.shadowBlur = pulse;
                ctx.shadowColor = '#FFF';
            }

            ctx.beginPath();
            ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Clear glow for the rest of the bird parts
            ctx.shadowBlur = 0;

            // Galaxy Stars effect
            if (this.effect === 'star') {
                ctx.fillStyle = '#FFF';
                for (let i = 0; i < 5; i++) {
                    const sx = (Math.sin(this.frame * 0.1 + i) * 10);
                    const sy = (Math.cos(this.frame * 0.1 + i) * 6);
                    ctx.fillRect(sx, sy, 1.5, 1.5);
                }
            }

            const wingY = Math.sin(this.frame * (Math.PI / 1.5)) * 5;
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.ellipse(-5, wingY, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(8, -4, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(10, -4, 1.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FF6B00';
            ctx.beginPath();
            ctx.moveTo(14, 0);
            ctx.lineTo(22, 2);
            ctx.lineTo(14, 5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.restore();
        }

        checkCollision(pipes) {
            if (this.y + 12 > CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT) return true;
            if (this.y - 12 < 0) return true;
            for (let pipe of pipes) {
                if (this.x + 12 > pipe.x && this.x - 12 < pipe.x + CONFIG.PIPE_WIDTH) {
                    if (this.y - 12 < pipe.topHeight || this.y + 12 > pipe.topHeight + CONFIG.PIPE_GAP) return true;
                }
            }
            return false;
        }
    }

    // =====================================================
    // Pipe Class
    // =====================================================
    class Pipe {
        constructor(x) {
            this.x = x;
            this.topHeight = Math.random() * (CONFIG.CANVAS_HEIGHT - CONFIG.PIPE_GAP - CONFIG.GROUND_HEIGHT - 100) + 50;
            this.passed = false;
        }

        update() {
            if (!gameState.isPaused && !gameState.isGameOver) {
                this.x -= CONFIG.PIPE_SPEED * gameState.difficulty;
            }
        }

        draw() {
            this.drawSinglePipe(this.x, 0, this.topHeight, true);
            this.drawSinglePipe(this.x, this.topHeight + CONFIG.PIPE_GAP, CONFIG.CANVAS_HEIGHT - (this.topHeight + CONFIG.PIPE_GAP) - CONFIG.GROUND_HEIGHT, false);
        }

        drawSinglePipe(x, y, height, isTop) {
            // Round to integer pixels to prevent sub-pixel shimmer/shaking
            x = Math.round(x);
            y = Math.round(y);
            height = Math.round(height);

            const t = gameState.dayNightCycle;
            const colors = getColors();
            const body = lerpColor(colors.day.pipeBody, colors.night.pipeBody, t);
            const light = lerpColor(colors.day.pipeLight, colors.night.pipeLight, t);
            const dark = lerpColor(colors.day.pipeDark, colors.night.pipeDark, t);
            const border = lerpColor(colors.day.pipeBorder, colors.night.pipeBorder, t);

            const pipeWidth = CONFIG.PIPE_WIDTH;
            const lipHeight = 25;

            // Body gradient
            const bodyGrad = ctx.createLinearGradient(x, 0, x + pipeWidth, 0);
            bodyGrad.addColorStop(0, dark);
            bodyGrad.addColorStop(0.3, body);
            bodyGrad.addColorStop(0.5, light);
            bodyGrad.addColorStop(0.7, body);
            bodyGrad.addColorStop(1, dark);

            ctx.fillStyle = bodyGrad;
            ctx.fillRect(x, y, pipeWidth, height);

            if (t < 0.95) {
                ctx.strokeStyle = border;
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, pipeWidth, height);
            }

            // Lip gradient (wider, covers x-5 to x+pipeWidth+5)
            const lipX = x - 5;
            const lipW = pipeWidth + 10;
            const lipY = isTop ? y + height - lipHeight : y;
            const lipGrad = ctx.createLinearGradient(lipX, 0, lipX + lipW, 0);
            lipGrad.addColorStop(0, dark);
            lipGrad.addColorStop(0.3, body);
            lipGrad.addColorStop(0.5, light);
            lipGrad.addColorStop(0.7, body);
            lipGrad.addColorStop(1, dark);

            ctx.fillStyle = lipGrad;
            ctx.fillRect(lipX, lipY, lipW, lipHeight);
            if (t < 0.95) {
                ctx.strokeStyle = border;
                ctx.lineWidth = 2;
                ctx.strokeRect(lipX, lipY, lipW, lipHeight);
            }
        }

        isOffScreen() { return this.x + CONFIG.PIPE_WIDTH < 0; }
    }

    // =====================================================
    // Background Class
    // =====================================================
    class Background {
        constructor() {
            this.bgX = 0;
            this.initClouds();
            this.initStars();
            this.shootingStarTimer = 0;
        }

        initStars() {
            for (let i = 0; i < 50; i++) {
                gameState.stars.push({
                    x: Math.random() * CONFIG.CANVAS_WIDTH,
                    y: Math.random() * 300,
                    size: Math.random() * 2,
                    alpha: Math.random()
                });
            }
        }

        initClouds() {
            for (let i = 0; i < 5; i++) {
                gameState.clouds.push({
                    x: Math.random() * CONFIG.CANVAS_WIDTH,
                    y: Math.random() * 200,
                    width: Math.random() * 60 + 40,
                    height: Math.random() * 30 + 20,
                    speed: Math.random() * 0.3 + 0.1
                });
            }
        }

        draw() {
            const t = gameState.dayNightCycle;
            const colors = getColors();
            const skyTop = lerpColor(colors.day.skyTop, colors.night.skyTop, t);
            const skyBottom = lerpColor(colors.day.skyBottom, colors.night.skyBottom, t);
            const hillBack = lerpColor(colors.day.hillBack, colors.night.hillBack, t);
            const hillFront = lerpColor(colors.day.hillFront, colors.night.hillFront, t);
            const ground = lerpColor(colors.day.ground, colors.night.ground, t);
            const groundTop = lerpColor(colors.day.groundTop, colors.night.groundTop, t);

            const skyGrad = ctx.createLinearGradient(0, 0, 0, CONFIG.CANVAS_HEIGHT);
            skyGrad.addColorStop(0, skyTop);
            skyGrad.addColorStop(1, skyBottom);
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

            if (t > 0.3) {
                ctx.fillStyle = `rgba(255, 255, 255, ${t * 0.8})`;
                gameState.stars.forEach(star => {
                    ctx.beginPath();
                    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                    ctx.fill();
                });

                // Draw Shooting Stars
                gameState.shootingStars.forEach(s => {
                    ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha})`;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x + s.length * Math.cos(s.angle), s.y + s.length * Math.sin(s.angle));
                    ctx.stroke();
                });
            }

            const bgType = getColors().bgType;
            if (bgType === 'buildings') {
                this.drawBuildings(hillBack, 0.2);
                this.drawBuildings(hillFront, 0.5);
            } else if (bgType === 'dunes') {
                this.drawDunes(hillBack, 0.2);
                this.drawDunes(hillFront, 0.5);
            } else if (bgType === 'craters') {
                this.drawCraters(hillBack, 0.2);
                this.drawCraters(hillFront, 0.5);
            } else {
                this.drawHills(hillBack, 0.2);
                this.drawHills(hillFront, 0.5);
            }

            // Clouds fade out at night
            if (t < 0.8) {
                ctx.fillStyle = colors.day.cloud; // Ensure they use the daytime white cloud color
                ctx.globalAlpha = 1 - (t / 0.8);
                gameState.clouds.forEach(cloud => this.drawCloud(cloud.x, cloud.y, cloud.width, cloud.height));
                ctx.globalAlpha = 1;
            }

            ctx.fillStyle = ground;
            ctx.fillRect(0, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT, CONFIG.CANVAS_WIDTH, CONFIG.GROUND_HEIGHT);
            ctx.fillStyle = groundTop;
            ctx.fillRect(0, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT, CONFIG.CANVAS_WIDTH, 15);
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT, CONFIG.CANVAS_WIDTH, 15);

            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            for (let i = 0; i < CONFIG.CANVAS_WIDTH + 40; i += 40) {
                const shift = (this.bgX * 2) % 40;
                ctx.fillRect(i + shift, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT + 15, 2, CONFIG.GROUND_HEIGHT);
            }
        }

        drawHills(color, speedMult) {
            ctx.fillStyle = color;
            ctx.beginPath();
            const hShift = (this.bgX * speedMult) % 200;
            ctx.moveTo(hShift, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT);
            for (let i = 0; i <= CONFIG.CANVAS_WIDTH + 200; i += 100) {
                ctx.quadraticCurveTo(i - 50 + hShift, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - 40, i + hShift, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT);
            }
            ctx.fill();
        }

        drawBuildings(color, speedMult) {
            ctx.fillStyle = color;
            const hShift = (this.bgX * speedMult) % 150;
            const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;

            // Draw a pattern of building heights
            const heights = [60, 100, 80, 120, 70];
            const widths = [40, 30, 45, 35, 40];

            ctx.beginPath();
            let currentX = hShift - 150;
            while (currentX < CONFIG.CANVAS_WIDTH + 150) {
                for (let i = 0; i < heights.length; i++) {
                    const h = heights[i];
                    const w = widths[i];
                    ctx.fillRect(currentX, groundY - h, w, h);

                    // Add a grid of many windows
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; // Bright white windows
                    const windowW = 4;
                    const windowH = 3;
                    const spacingX = 4;
                    const spacingY = 6;

                    for (let wx = currentX + 4; wx < currentX + w - 4; wx += windowW + spacingX) {
                        for (let wy = groundY - h + 10; wy < groundY - 10; wy += windowH + spacingY) {
                            ctx.fillRect(wx, wy, windowW, windowH);
                        }
                    }
                    ctx.fillStyle = color;

                    currentX += w + 5;
                }
            }
        }

        drawDunes(color, speedMult) {
            ctx.fillStyle = color;
            ctx.beginPath();
            const hShift = (this.bgX * speedMult) % 300;
            const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;

            ctx.moveTo(hShift - 300, groundY);
            for (let i = -300; i <= CONFIG.CANVAS_WIDTH + 300; i += 300) {
                ctx.bezierCurveTo(
                    i + 50 + hShift, groundY - 30,
                    i + 200 + hShift, groundY - 50,
                    i + 300 + hShift, groundY
                );
            }
            ctx.fill();
        }

        drawCraters(color, speedMult) {
            ctx.fillStyle = color;
            const hShift = (this.bgX * speedMult) % 400;
            const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;

            // Base ground line
            ctx.fillRect(0, groundY - 10, CONFIG.CANVAS_WIDTH, 10);

            // Draw hills/craters
            ctx.beginPath();
            ctx.moveTo(hShift - 400, groundY);
            for (let i = -400; i <= CONFIG.CANVAS_WIDTH + 400; i += 200) {
                ctx.quadraticCurveTo(i + 100 + hShift, groundY - 40, i + 200 + hShift, groundY);
            }
            ctx.fill();

            // Craters (circles with shadow)
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            const craterOffsets = [50, 150, 250, 350];
            const craterSizes = [10, 15, 8, 20];

            for (let i = -400; i <= CONFIG.CANVAS_WIDTH + 400; i += 400) {
                craterOffsets.forEach((off, idx) => {
                    ctx.beginPath();
                    ctx.ellipse(i + off + hShift, groundY - 15, craterSizes[idx], craterSizes[idx] / 2, 0, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
        }

        drawCloud(x, y, width, height) {
            ctx.beginPath();
            ctx.arc(x, y, height / 2, 0, Math.PI * 2);
            ctx.arc(x + width * 0.25, y - height * 0.25, height * 0.6, 0, Math.PI * 2);
            ctx.arc(x + width * 0.5, y, height * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }

        update() {
            if (!gameState.isPaused && !gameState.isGameOver) {
                this.bgX -= 1;
                if (this.bgX <= -800) this.bgX = 0;

                const t = gameState.dayNightCycle;

                // Only update clouds if they are visible
                if (t < 1) {
                    gameState.clouds.forEach(cloud => {
                        cloud.x -= cloud.speed;
                        if (cloud.x + cloud.width < 0) {
                            cloud.x = CONFIG.CANVAS_WIDTH;
                            cloud.y = Math.random() * 200;
                        }
                    });
                }

                // Update Shooting Stars at night
                if (t > 0.5) {
                    this.shootingStarTimer++;
                    if (this.shootingStarTimer > Math.random() * 200 + 100) {
                        gameState.shootingStars.push({
                            x: Math.random() * CONFIG.CANVAS_WIDTH,
                            y: Math.random() * 200,
                            length: Math.random() * 20 + 20,
                            speed: Math.random() * 10 + 5,
                            angle: Math.PI / 4,
                            alpha: 1
                        });
                        this.shootingStarTimer = 0;
                    }

                    gameState.shootingStars.forEach((s, i) => {
                        s.x -= s.speed * Math.cos(s.angle);
                        s.y -= s.speed * Math.sin(s.angle);
                        s.alpha -= 0.02;
                        if (s.alpha <= 0) gameState.shootingStars.splice(i, 1);
                    });
                }
            }
        }
    }

    class ParticleSystem {
        static update() {
            gameState.particles = gameState.particles.filter(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += 0.2;
                particle.life -= 0.05;
                return particle.life > 0;
            });
        }
        static draw() {
            gameState.particles.forEach(particle => {
                ctx.save();
                ctx.globalAlpha = particle.life;
                ctx.fillStyle = particle.color;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
        }
    }

    class AudioSystem {
        constructor() { this.audioCtx = null; }
        init() { if (this.audioCtx) return; this.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
        play(type) {
            if (gameState.isMuted || !this.audioCtx) return;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.connect(gain); gain.connect(this.audioCtx.destination);
            if (type === 'wing') {
                osc.frequency.setValueAtTime(400, this.audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(100, this.audioCtx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
                osc.start(); osc.stop(this.audioCtx.currentTime + 0.1);
            } else if (type === 'point') {
                osc.frequency.setValueAtTime(600, this.audioCtx.currentTime);
                osc.frequency.setValueAtTime(800, this.audioCtx.currentTime + 0.05);
                gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
                osc.start(); osc.stop(this.audioCtx.currentTime + 0.15);
            } else if (type === 'hit') {
                const t = this.audioCtx.currentTime;

                // Layer 1: Initial impact crack (sharp high-freq burst)
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(800, t);
                osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);
                gain.gain.setValueAtTime(0.35, t);
                gain.gain.linearRampToValueAtTime(0, t + 0.2);
                osc.start(t); osc.stop(t + 0.2);

                // Layer 2: Heavy low thump (body impact)
                const thumpOsc = this.audioCtx.createOscillator();
                const thumpGain = this.audioCtx.createGain();
                thumpOsc.connect(thumpGain); thumpGain.connect(this.audioCtx.destination);
                thumpOsc.type = 'sine';
                thumpOsc.frequency.setValueAtTime(80, t);
                thumpOsc.frequency.exponentialRampToValueAtTime(20, t + 0.3);
                thumpGain.gain.setValueAtTime(0.4, t);
                thumpGain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
                thumpOsc.start(t); thumpOsc.stop(t + 0.3);

                // Layer 3: Metallic clang (hitting pipe)
                const clangOsc = this.audioCtx.createOscillator();
                const clangGain = this.audioCtx.createGain();
                clangOsc.connect(clangGain); clangGain.connect(this.audioCtx.destination);
                clangOsc.type = 'square';
                clangOsc.frequency.setValueAtTime(500, t);
                clangOsc.frequency.exponentialRampToValueAtTime(150, t + 0.08);
                clangGain.gain.setValueAtTime(0.15, t);
                clangGain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
                clangOsc.start(t); clangOsc.stop(t + 0.1);

                // Layer 4: Noise burst (splat/crash texture)
                const bufferSize = Math.floor(this.audioCtx.sampleRate * 0.15);
                const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
                const data = noiseBuffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
                }
                const noiseSource = this.audioCtx.createBufferSource();
                const noiseGain = this.audioCtx.createGain();
                noiseSource.buffer = noiseBuffer;
                noiseSource.connect(noiseGain); noiseGain.connect(this.audioCtx.destination);
                noiseGain.gain.setValueAtTime(0.2, t);
                noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
                noiseSource.start(t); noiseSource.stop(t + 0.15);
            } else if (type === 'die') {
                // Falling whistle sound
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, this.audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(100, this.audioCtx.currentTime + 0.5);
                gain.gain.setValueAtTime(0.15, this.audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.5);
                osc.start(); osc.stop(this.audioCtx.currentTime + 0.5);
            } else if (type === 'ground') {
                // Ground impact thud
                const gt = this.audioCtx.currentTime;
                osc.type = 'sine';
                osc.frequency.setValueAtTime(150, gt);
                osc.frequency.exponentialRampToValueAtTime(30, gt + 0.2);
                gain.gain.setValueAtTime(0.4, gt);
                gain.gain.exponentialRampToValueAtTime(0.01, gt + 0.25);
                osc.start(gt); osc.stop(gt + 0.25);

                // Noise for dusty impact
                const bufSize = Math.floor(this.audioCtx.sampleRate * 0.1);
                const buf = this.audioCtx.createBuffer(1, bufSize, this.audioCtx.sampleRate);
                const d = buf.getChannelData(0);
                for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
                const src = this.audioCtx.createBufferSource();
                const ng = this.audioCtx.createGain();
                src.buffer = buf;
                src.connect(ng); ng.connect(this.audioCtx.destination);
                ng.gain.setValueAtTime(0.25, gt);
                ng.gain.exponentialRampToValueAtTime(0.01, gt + 0.1);
                src.start(gt); src.stop(gt + 0.1);
            }
        }
    }

    let bird, background, audioSystem;

    function init() {
        // Handle mobile aspect ratio to prevent stretching
        const isMobile = window.innerWidth < 1000; // General mobile check
        if (isMobile) {
            const aspect = window.innerHeight / window.innerWidth;
            // standard flappy is 1.5 (400x600), iPhone 13 mini is ~2.16 (375x812)
            if (aspect > 1.5) {
                CONFIG.CANVAS_HEIGHT = Math.floor(CONFIG.CANVAS_WIDTH * aspect);
                // Limit maximum height to avoid extreme sky
                CONFIG.CANVAS_HEIGHT = Math.min(CONFIG.CANVAS_HEIGHT, 900);
            }
        }

        // Set canvas internal dimensions
        canvas.width = CONFIG.CANVAS_WIDTH;
        canvas.height = CONFIG.CANVAS_HEIGHT;

        // Initialize systems
        bird = new Bird();
        background = new Background();
        audioSystem = new AudioSystem();

        // Setup persistent state
        loadGameData();
        checkAdminParams();
        updateLeaderboard();

        // Ready UI
        setupEventListeners();
        setupShop();
        showScreen('start');

        // Start core loop
        gameLoop();
    }

    function checkAdminParams() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('admin') || urlParams.has('coins')) {
            const coins = parseInt(urlParams.get('coins')) || 50000;
            gameState.coins = coins;

            // Unlock all birds if admin param is present
            if (urlParams.has('admin')) {
                gameState.ownedBirds = Object.keys(BIRD_ROSTER);
                console.log("ADMIN MODE: All birds unlocked");
            }

            updateUI();
            console.log("ADMIN MODE: Coins set to " + coins);
        }
    }

    function setupEventListeners() {
        const container = document.querySelector('.game-container');

        const triggerInput = (e) => {
            // Prevent interference with UI elements
            if (e.target.tagName === 'BUTTON' || e.target.closest('.shop-item') || e.target.closest('.tab-btn')) return;

            audioSystem.init(); // Init AudioContext on first touch

            if (gameState.currentScreen === 'gameplay' && !gameState.isPaused) {
                e.preventDefault();
                bird.jump();
            } else if (gameState.currentScreen === 'start') {
                e.preventDefault();
                startGame();
            }
        };

        container.addEventListener('mousedown', triggerInput);
        container.addEventListener('touchstart', (e) => {
            if (e.target.tagName === 'BUTTON') return;
            triggerInput(e);
        }, { passive: false });

        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                audioSystem.init();
                if (gameState.currentScreen === 'gameplay' && !gameState.isPaused) {
                    e.preventDefault();
                    bird.jump();
                } else if (gameState.currentScreen === 'start') {
                    e.preventDefault();
                    startGame();
                }
            }
        });

        // Specific Button Event Handlers
        const attachButtonEvent = (btn, action) => {
            if (!btn) return;
            const handler = (e) => {
                e.preventDefault();
                e.stopPropagation();
                audioSystem.init();
                action();
            };
            btn.addEventListener('click', handler);
            btn.addEventListener('touchstart', handler, { passive: false });
        };

        attachButtonEvent(buttons.play, startGame);
        attachButtonEvent(buttons.playAgain, startGame);
        attachButtonEvent(buttons.pause, () => { gameState.isPaused = true; showScreen('pause'); });
        attachButtonEvent(buttons.resume, () => { gameState.isPaused = false; showScreen('gameplay'); });
        attachButtonEvent(buttons.restart, startGame);
        attachButtonEvent(buttons.home, () => { gameState.isGameOver = false; showScreen('start'); });
        attachButtonEvent(buttons.homeGameOver, () => { gameState.isGameOver = false; showScreen('start'); });
        attachButtonEvent(buttons.shop, () => { setupShop(); showScreen('shop'); });
        attachButtonEvent(buttons.leaderboard, () => { updateLeaderboard(); showScreen('leaderboard'); });
        attachButtonEvent(buttons.backFromLeaderboard, () => showScreen('start'));
        attachButtonEvent(buttons.backFromShop, () => showScreen('start'));
        attachButtonEvent(buttons.mute, toggleMute);
        attachButtonEvent(buttons.saveScore, handleSaveScore);

        const closeHatchBtn = document.getElementById('closeHatchBtn');
        if (closeHatchBtn) {
            attachButtonEvent(closeHatchBtn, () => {
                showScreen('shop');
                setupShop();
            });
        }

        uiElements.playerNameInput.addEventListener('keydown', (e) => {
            if (e.code === 'Enter') handleSaveScore();
        });

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });
    }

    function showScreen(name) {
        Object.keys(screens).forEach(s => screens[s].classList.remove('active'));
        if (screens[name]) screens[name].classList.add('active');
        gameState.currentScreen = name;
        if (name === 'leaderboard') updateLeaderboard();
    }

    function startGame() {
        gameState.score = 0;
        gameState.isGameOver = false;
        gameState.isPaused = false;
        gameState.isDying = false;
        gameState.pipes = [];
        gameState.particles = [];
        gameState.difficulty = 1;
        bird.reset();
        bird.updateSprite();
        gameState.dayNightCycle = 0;
        showScreen('gameplay');
        updateUI();
    }

    function pauseGame() { gameState.isPaused = true; showScreen('pause'); }
    function resumeGame() { gameState.isPaused = false; showScreen('gameplay'); }
    function goHome() { showScreen('start'); }

    function gameOver() {
        gameState.isGameOver = true;

        // Determine if score deserves a leaderboard entry
        const scores = JSON.parse(localStorage.getItem('leaderboard_data') || '[]');
        const isTop3 = scores.length < 3 || gameState.score > (scores[2]?.score || 0);

        if (isTop3) {
            gameState.bestScore = Math.max(gameState.bestScore, gameState.score);
            uiElements.entryScore.textContent = gameState.score;
            showScreen('nameEntry');
            setTimeout(() => uiElements.playerNameInput.focus(), 100);
            return;
        }

        gameState.coins += Math.floor(gameState.score / 2);
        showGameOverLogic();
    }

    function showGameOverLogic() {
        saveGameData();
        uiElements.finalScore.textContent = gameState.score;
        uiElements.bestScore.textContent = gameState.bestScore;

        const scores = JSON.parse(localStorage.getItem('leaderboard_data') || '[]');
        let rank = scores.findIndex(s => s.score <= gameState.score);
        if (rank === -1 && scores.length < 10) rank = scores.length;

        let medal = '';
        if (rank === 0) medal = '🥇';
        else if (rank === 1) medal = '🥈';
        else if (rank === 2) medal = '🥉';

        uiElements.medalDisplay.textContent = medal;
        showScreen('gameOver');
        updateUI();
    }

    function updateGame() {
        if (gameState.currentScreen !== 'gameplay' || gameState.isPaused) return;

        if (bird.isDying) {
            bird.update();
            return;
        }

        if (gameState.isGameOver) return;

        bird.update();
        background.update();
        ParticleSystem.update();

        const targetCycle = 1 - Math.abs(1 - (gameState.score % 60) / 30);
        gameState.dayNightCycle += (targetCycle - gameState.dayNightCycle) * 0.01;

        if (gameState.pipes.length === 0 || gameState.pipes[gameState.pipes.length - 1].x < CONFIG.CANVAS_WIDTH - 200) {
            gameState.pipes.push(new Pipe(CONFIG.CANVAS_WIDTH));
        }

        gameState.pipes = gameState.pipes.filter(pipe => {
            pipe.update();
            if (!pipe.passed && pipe.x + CONFIG.PIPE_WIDTH < bird.x) {
                pipe.passed = true;
                gameState.score++;
                gameState.coins++; // Reward 1 coin per pipe passed
                audioSystem.play('point');
                updateUI();
                if (gameState.score % 10 === 0) gameState.difficulty += 0.1;
            }
            return !pipe.isOffScreen();
        });

        if (bird.checkCollision(gameState.pipes)) {
            audioSystem.play('hit');
            audioSystem.play('die');
            bird.startDying();
        }
    }

    function drawGame() {
        ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        background.draw();

        // Hide pipes in shop/leaderboard to keep UI clean
        if (gameState.currentScreen !== 'shop' && gameState.currentScreen !== 'leaderboard') {
            gameState.pipes.forEach(p => p.draw());
        }

        ParticleSystem.draw();

        // Only draw main bird in relevant screens to avoid overlap with Shop/Leaderboard
        if (gameState.currentScreen === 'gameplay' || gameState.currentScreen === 'start' || gameState.currentScreen === 'gameOver' || gameState.currentScreen === 'pause') {
            bird.draw();
        }
    }

    function gameLoop() {
        updateGame();
        drawGame();
        requestAnimationFrame(gameLoop);
    }

    function updateUI() {
        uiElements.currentScore.textContent = gameState.score;
        uiElements.coinCount.textContent = gameState.coins;
    }

    function showShopError(message) {
        const coinsDisplay = document.querySelector('.coins-display');
        coinsDisplay.classList.remove('shake');
        void coinsDisplay.offsetWidth; // Trigger reflow
        coinsDisplay.classList.add('shake');

        const messageEl = document.createElement('div');
        messageEl.className = 'shop-message';
        messageEl.textContent = message;
        document.getElementById('shopScreen').querySelector('.screen-content').appendChild(messageEl);

        setTimeout(() => messageEl.remove(), 1500);
        audioSystem.play('hit'); // Reuse hit sound for error
    }

    function toggleMute() {
        gameState.isMuted = !gameState.isMuted;
        buttons.mute.textContent = gameState.isMuted ? '🔇' : '🔊';
        saveGameData();
    }

    function setupShop() {
        const featured = document.getElementById('shopFeatured');
        const birdsGrid = document.getElementById('birdsGrid');

        featured.innerHTML = `
            <div class="egg-section" style="text-align: center; margin-bottom: 5px; display: flex; flex-direction: column; align-items: center;">
                <div class="mystery-egg" id="mysteryEggBtn" style="margin-top: 5px;">
                    <span style="font-size: 44px;">🥚</span>
                </div>
                <div style="display: flex; align-items: center; justify-content: center; position: relative;">
                    <button class="btn btn-primary" id="buyEggBtn" style="margin-top: 8px; width: auto; min-width: 140px; font-size: 11px;">OPEN EGG (${EGG_PRICE}🪙)</button>
                    <span class="pointing-hand">👈</span>
                </div>
            </div>
        `;

        birdsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; font-size: 10px; font-weight: bold; margin: 5px 0 8px; color: #fff; text-shadow: 2px 2px 0 #000; text-transform: uppercase; letter-spacing: 1px;">COLLECTION</div>
        `;

        const eggBtn = document.getElementById('mysteryEggBtn');
        const buyBtn = document.getElementById('buyEggBtn');

        const onBuy = () => openMysteryEgg();
        eggBtn.addEventListener('click', onBuy);
        buyBtn.addEventListener('click', onBuy);

        const birds = Object.keys(BIRD_ROSTER).map(id => ({
            id: id,
            ...BIRD_ROSTER[id]
        }));
        renderShopItems('birdsGrid', birds, 'bird', true);

        const scenes = Object.keys(THEMES).map(id => ({
            id: id,
            name: THEMES[id].name,
            price: THEMES[id].price,
            emoji: THEMES[id].emoji,
            colors: THEMES[id].day
        }));
        renderShopItems('backgroundsGrid', scenes, 'scene');
    }

    function generateBirdSVG(birdColor, size = { w: 34, h: 26 }) {
        let bodyFill = birdColor;
        let extraContent = '';

        if (birdColor === 'rainbow') {
            const gradId = `rainbow-${Math.random().toString(36).substr(2, 9)}`;
            bodyFill = `url(#${gradId})`;
            extraContent = `
                <defs>
                    <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#FF0000" />
                        <stop offset="20%" stop-color="#FF7F00" />
                        <stop offset="40%" stop-color="#FFFF00" />
                        <stop offset="60%" stop-color="#00FF00" />
                        <stop offset="80%" stop-color="#0000FF" />
                        <stop offset="100%" stop-color="#8B00FF" />
                    </linearGradient>
                </defs>
                <!-- Sparkle Aura for Legendary -->
                <circle cx="10" cy="10" r="1.5" fill="#FFD700">
                    <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />
                </circle>
                <circle cx="25" cy="5" r="1" fill="#FF00FF">
                    <animate attributeName="opacity" values="0;1;0" dur="1.2s" repeatCount="indefinite" />
                </circle>
                <circle cx="15" cy="25" r="1.2" fill="#00FFFF">
                    <animate attributeName="opacity" values="1;0.5;1" dur="0.8s" repeatCount="indefinite" />
                </circle>
                <circle cx="35" cy="20" r="0.8" fill="#ADFF2F">
                    <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
                </circle>
            `;
        }

        return `
            <svg viewBox="0 0 40 30" width="${size.w}" height="${size.h}" style="filter: drop-shadow(1.5px 1.5px 0 #000);">
                ${extraContent}
                <!-- Body -->
                <ellipse cx="20" cy="15" rx="17" ry="12" fill="${bodyFill}" stroke="#000" stroke-width="1.5" />
                <!-- Wing -->
                <ellipse cx="14" cy="16" rx="7" ry="4" fill="#FFF" stroke="#000" stroke-width="1.2" />
                <!-- Eye -->
                <circle cx="28" cy="11" r="5" fill="#FFF" stroke="#000" stroke-width="1.2" />
                <circle cx="30" cy="11" r="2" fill="#000" />
                <!-- Beak -->
                <path d="M34 16l6 2-6 3z" fill="#FF6B00" stroke="#000" stroke-width="1.2" />
            </svg>`;
    }

    function renderShopItems(gridId, items, type, append = false) {
        const grid = document.getElementById(gridId);
        if (!append) grid.innerHTML = '';

        items.forEach(item => {
            const div = document.createElement('div');
            div.className = 'shop-item';
            const isOwned = isItemOwned(type, item.id);

            let isSelected = false;
            if (type === 'bird') isSelected = (gameState.selectedBird === item.id);
            if (type === 'scene') isSelected = (gameState.selectedBackground === item.id);

            if (isOwned && isSelected) div.classList.add('selected');
            if (!isOwned && type === 'bird') div.classList.add('locked');

            let preview;
            if (type === 'bird') {
                preview = `<div class="item-preview">${generateBirdSVG(item.color)}</div>`;
            } else {
                preview = `<div class="item-preview scene-preview" style="background: linear-gradient(${item.colors.skyTop}, ${item.colors.skyBottom})"><div class="scene-emoji">${item.emoji}</div></div>`;
            }

            const rarityTag = item.rarity ? `<div class="rarity-tag rarity-${item.rarity.toLowerCase()}">${item.rarity}</div>` : '';

            const priceLabel = isOwned ? '' : (type === 'scene' ? item.price + '🪙' : '');
            div.innerHTML = `${preview}${rarityTag}<div class="item-price" style="margin-top: 2px;">${priceLabel}</div>`;

            const buyHandler = (e) => {
                e.preventDefault();
                e.stopPropagation();
                purchaseItem(type, item, isOwned);
            };
            div.addEventListener('click', buyHandler);
            div.addEventListener('touchstart', buyHandler, { passive: false });
            grid.appendChild(div);
        });
    }

    function isItemOwned(type, id) {
        if (type === 'bird') return gameState.ownedBirds.includes(id);
        const owned = JSON.parse(localStorage.getItem(`owned_${type}s`) || '{"classic":true}');
        return owned[id];
    }

    function openMysteryEgg() {
        if (gameState.coins < EGG_PRICE) {
            showShopError('NOT ENOUGH COINS!');
            return;
        }

        const egg = document.getElementById('mysteryEggBtn');
        if (egg.classList.contains('cracking')) return;

        gameState.coins -= EGG_PRICE;
        updateUI();

        egg.classList.add('cracking');
        egg.innerHTML = '<span style="font-size: 50px;">🥚</span><div class="egg-crack">⚡</div>';
        audioSystem.play('wing');

        setTimeout(() => {
            egg.innerHTML = '<span style="font-size: 50px;">🐣</span><div class="egg-crack">💥</div>';
            audioSystem.play('point');

            setTimeout(() => {
                const rewardId = getRandomBird();
                if (!gameState.ownedBirds.includes(rewardId)) gameState.ownedBirds.push(rewardId);
                gameState.selectedBird = rewardId;
                saveGameData();

                const birdData = BIRD_ROSTER[rewardId];
                uiElements.hatchBirdPreview.innerHTML = generateBirdSVG(birdData.color, { w: 90, h: 70 });
                uiElements.hatchBirdPreview.classList.add('hatch-glow');
                uiElements.hatchBirdPreview.style.background = 'transparent';
                uiElements.hatchBirdName.textContent = birdData.name;
                uiElements.hatchBirdRarity.textContent = birdData.rarity;
                uiElements.hatchBirdRarity.className = `rarity-tag rarity-${birdData.rarity.toLowerCase()}`;

                showScreen('hatch');
                egg.classList.remove('cracking');
                egg.innerHTML = '<span style="font-size: 50px;">🥚</span>';
                setupShop();
            }, 600);
        }, 800);
    }

    function purchaseItem(type, item, isOwned) {
        if (isOwned) {
            if (type === 'bird') gameState.selectedBird = item.id;
            if (type === 'scene') gameState.selectedBackground = item.id;
            saveGameData();
            setupShop();
        } else if (type === 'scene') {
            if (gameState.coins >= item.price) {
                gameState.coins -= item.price;
                const owned = JSON.parse(localStorage.getItem(`owned_${type}s`) || '{"classic":true}');
                owned[item.id] = true;
                localStorage.setItem(`owned_${type}s`, JSON.stringify(owned));
                gameState.selectedBackground = item.id;
                saveGameData();
                updateUI();
                setupShop();
            } else {
                showShopError('NOT ENOUGH COINS!');
            }
        }
    }

    function switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === tab + 'Tab'));
    }

    function updateLeaderboard() {
        const scores = JSON.parse(localStorage.getItem('leaderboard_data') || '[]');
        uiElements.leaderboardList.innerHTML = scores.map((s, i) => {
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
            return `<div class="leaderboard-entry ${i < 3 ? 'rank-' + (i + 1) : ''}"><span>${medal} ${s.name}</span><span>${s.score}</span></div>`;
        }).join('') || '<div class="leaderboard-entry">NO SCORES YET</div>';
    }

    function handleSaveScore() {
        const name = uiElements.playerNameInput.value.trim() || 'PLAYER';
        saveScoreToLeaderboard(gameState.score, name);
        uiElements.playerNameInput.value = '';
        showGameOver();
    }

    function showGameOver() {
        saveGameData();
        uiElements.finalScore.textContent = gameState.score;
        uiElements.bestScore.textContent = gameState.bestScore;

        // Determine Medal based on Rank
        const scores = JSON.parse(localStorage.getItem('leaderboard_data') || '[]');
        let rank = scores.findIndex(s => s.score <= gameState.score);
        if (rank === -1 && scores.length < 10) rank = scores.length;

        let medal = '';
        if (rank === 0) medal = '🥇';
        else if (rank === 1) medal = '🥈';
        else if (rank === 2) medal = '🥉';

        uiElements.medalDisplay.textContent = medal;
        showScreen('gameOver');
        bird.reset(); // Reset bird position for the home screen preview
    }

    function saveScoreToLeaderboard(score, name) {
        const scores = JSON.parse(localStorage.getItem('leaderboard_data') || '[]');
        scores.push({ name, score });
        scores.sort((a, b) => b.score - a.score);
        localStorage.setItem('leaderboard_data', JSON.stringify(scores.slice(0, 10)));
    }

    function saveGameData() {
        localStorage.setItem('fly_bird_save', JSON.stringify({
            best: gameState.bestScore,
            coins: gameState.coins,
            bird: gameState.selectedBird,
            ownedBirds: gameState.ownedBirds,
            scene: gameState.selectedBackground,
            mute: gameState.isMuted
        }));
    }

    function loadGameData() {
        const rawSave = localStorage.getItem('fly_bird_save');
        if (!rawSave) {
            gameState.coins = 0; // Fresh start if no save exists
            return;
        }
        const save = JSON.parse(rawSave);
        gameState.bestScore = save.best || 0;
        gameState.coins = (save.coins !== undefined) ? save.coins : 0;
        gameState.selectedBird = save.bird || 'yellow';
        gameState.ownedBirds = save.ownedBirds || ['yellow'];
        gameState.selectedBackground = save.scene || 'classic';
        gameState.isMuted = save.mute || false;
        buttons.mute.textContent = gameState.isMuted ? '🔇' : '🔊';
        updateUI();
    }

    // Expose to window for testing/console hacking
    window.gameState = gameState;
    window.updateUI = updateUI;
    window.setDevData = (p, c) => {
        if (p !== undefined) gameState.bestScore = p;
        if (c !== undefined) gameState.coins = c;
        updateUI();
        saveGameData();
    };

    document.addEventListener('DOMContentLoaded', init);
})();
