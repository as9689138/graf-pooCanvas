// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Clase Ball (Pelota)
class Ball {
    constructor(x, y, radius, speedX, speedY, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speedX = speedX;
        this.speedY = speedY;
        this.color = color;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }

    move() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Rebote en borde superior e inferior
        if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
            this.speedY = -this.speedY;
        }
    }

    reset() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;

        // Cambia dirección horizontal al reiniciar
        this.speedX = -this.speedX;
    }
}

// Clase Paddle (Paleta)
class Paddle {
    constructor(x, y, width, height, color, isPlayerControlled = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.isPlayerControlled = isPlayerControlled;
        this.speed = 5;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    move(direction) {
        if (direction === 'up' && this.y > 0) {
            this.y -= this.speed;
        } else if (direction === 'down' && this.y + this.height < canvas.height) {
            this.y += this.speed;
        }
    }

    // La CPU seguirá la pelota más cercana a su lado
    autoMove(targetBall) {
        if (!targetBall) return;

        const centroPaleta = this.y + this.height / 2;

        if (targetBall.y < centroPaleta && this.y > 0) {
            this.y -= this.speed;
        } else if (targetBall.y > centroPaleta && this.y + this.height < canvas.height) {
            this.y += this.speed;
        }
    }
}

// Clase Game
class Game {
    constructor() {
        this.balls = [
            new Ball(canvas.width / 2, canvas.height / 2, 8, 3, 2, '#ffffff'),
            new Ball(canvas.width / 2, canvas.height / 2, 10, -4, 3, '#00ffcc'),
            new Ball(canvas.width / 2, canvas.height / 2, 12, 5, -2, '#ff4c4c'),
            new Ball(canvas.width / 2, canvas.height / 2, 14, -3, -4, '#ffd166'),
            new Ball(canvas.width / 2, canvas.height / 2, 6, 6, 2, '#8a5cff')
        ];

        // Jugador: doble de alto
        this.paddle1 = new Paddle(
            20,
            canvas.height / 2 - 100,
            10,
            200,
            '#00ffcc',
            true
        );

        // CPU
        this.paddle2 = new Paddle(
            canvas.width - 30,
            canvas.height / 2 - 50,
            10,
            100,
            '#ff4c4c'
        );

        this.keys = {};
    }

    draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        this.paddle1.draw();
        this.paddle2.draw();

        for (const ball of this.balls) {
            ball.draw();
        }
    }

    update() {
        // Movimiento del jugador
        if (this.keys['ArrowUp']) {
            this.paddle1.move('up');
        }
        if (this.keys['ArrowDown']) {
            this.paddle1.move('down');
        }

        // La CPU sigue la pelota más cercana a su lado
        const targetBall = this.getClosestBallToCPU();
        this.paddle2.autoMove(targetBall);

        // Actualizar cada pelota
        for (const ball of this.balls) {
            ball.move();

            // Colisión con paleta del jugador
            if (
                ball.x - ball.radius <= this.paddle1.x + this.paddle1.width &&
                ball.x + ball.radius >= this.paddle1.x &&
                ball.y >= this.paddle1.y &&
                ball.y <= this.paddle1.y + this.paddle1.height
            ) {
                ball.speedX = Math.abs(ball.speedX);

                // Evita que la pelota se quede "pegada" a la paleta
                ball.x = this.paddle1.x + this.paddle1.width + ball.radius;
            }

            // Colisión con paleta CPU
            if (
                ball.x + ball.radius >= this.paddle2.x &&
                ball.x - ball.radius <= this.paddle2.x + this.paddle2.width &&
                ball.y >= this.paddle2.y &&
                ball.y <= this.paddle2.y + this.paddle2.height
            ) {
                ball.speedX = -Math.abs(ball.speedX);

                // Evita que la pelota se quede "pegada" a la paleta
                ball.x = this.paddle2.x - ball.radius;
            }

            // Si sale por izquierda o derecha, reinicia
            if (ball.x + ball.radius < 0 || ball.x - ball.radius > canvas.width) {
                ball.reset();
            }
        }
    }

    // Buscar la pelota más cercana al lado derecho para que la CPU la siga
    getClosestBallToCPU() {
        let closestBall = null;
        let minDistance = Infinity;

        for (const ball of this.balls) {
            const distance = Math.abs(this.paddle2.x - ball.x);

            if (distance < minDistance) {
                minDistance = distance;
                closestBall = ball;
            }
        }

        return closestBall;
    }

    handleInput() {
        window.addEventListener('keydown', (event) => {
            this.keys[event.key] = true;
        });

        window.addEventListener('keyup', (event) => {
            this.keys[event.key] = false;
        });
    }

    run() {
        this.handleInput();

        const gameLoop = () => {
            this.update();
            this.draw();
            requestAnimationFrame(gameLoop);
        };

        gameLoop();
    }
}

// Iniciar juego
const game = new Game();
game.run();