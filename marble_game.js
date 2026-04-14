// 游戏变量
let canvas;
let ctx;
let ball;
let paddle;
let bricks;
let score;
let lives;
let gameInterval;
let isGameRunning;
let isPaused;

// 初始化游戏
function initGame() {
    // 获取画布和上下文
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // 重置游戏状态
    score = 0;
    lives = 3;
    isGameRunning = false;
    isPaused = false;
    
    // 更新显示
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
    
    // 创建弹珠
    ball = {
        x: canvas.width / 2,
        y: canvas.height - 30,
        radius: 8,
        dx: 4,
        dy: -4,
        color: '#333'
    };
    
    // 创建 paddle
    paddle = {
        width: 100,
        height: 15,
        x: (canvas.width - 100) / 2,
        y: canvas.height - 20,
        speed: 8,
        color: '#333',
        isMovingLeft: false,
        isMovingRight: false
    };
    
    // 创建砖块
    bricks = [];
    const brickRowCount = 5;
    const brickColumnCount = 9;
    const brickWidth = 75;
    const brickHeight = 20;
    const brickPadding = 10;
    const brickOffsetTop = 60;
    const brickOffsetLeft = 35;
    
    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            bricks[c][r] = {
                x: c * (brickWidth + brickPadding) + brickOffsetLeft,
                y: r * (brickHeight + brickPadding) + brickOffsetTop,
                width: brickWidth,
                height: brickHeight,
                color: getBrickColor(r),
                status: 1
            };
        }
    }
    
    // 绑定事件监听
    document.addEventListener('keydown', keyDownHandler);
    document.addEventListener('keyup', keyUpHandler);
    document.addEventListener('mousemove', mouseMoveHandler);
    document.getElementById('startButton').addEventListener('click', startGame);
    document.getElementById('pauseButton').addEventListener('click', pauseGame);
    document.getElementById('resetButton').addEventListener('click', resetGame);
    
    // 绘制初始状态
    draw();
}

// 获取砖块颜色
function getBrickColor(row) {
    const colors = ['#FFB6C1', '#87CEFA', '#98FB98', '#FFD700', '#DDA0DD'];
    return colors[row % colors.length];
}

// 键盘按下处理
function keyDownHandler(e) {
    if (e.key === 'Right' || e.key === 'ArrowRight') {
        paddle.isMovingRight = true;
    } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        paddle.isMovingLeft = true;
    }
}

// 键盘释放处理
function keyUpHandler(e) {
    if (e.key === 'Right' || e.key === 'ArrowRight') {
        paddle.isMovingRight = false;
    } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        paddle.isMovingLeft = false;
    }
}

// 鼠标移动处理
function mouseMoveHandler(e) {
    const relativeX = e.clientX - canvas.offsetLeft;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddle.x = relativeX - paddle.width / 2;
    }
}

// 开始游戏
function startGame() {
    if (!isGameRunning || isPaused) {
        isGameRunning = true;
        isPaused = false;
        gameInterval = setInterval(updateGame, 10);
        document.getElementById('startButton').textContent = '游戏中...';
        document.getElementById('pauseButton').textContent = '暂停游戏';
    }
}

// 更新游戏状态
function updateGame() {
    if (isPaused) return;
    
    // 移动 paddle
    if (paddle.isMovingRight && paddle.x < canvas.width - paddle.width) {
        paddle.x += paddle.speed;
    } else if (paddle.isMovingLeft && paddle.x > 0) {
        paddle.x -= paddle.speed;
    }
    
    // 移动弹珠
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // 弹珠与墙壁碰撞检测
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx;
    }
    if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
    }
    
    // 弹珠与 paddle 碰撞检测
    if (ball.y + ball.radius > paddle.y && 
        ball.x > paddle.x && 
        ball.x < paddle.x + paddle.width) {
        ball.dy = -ball.dy;
        // 根据碰撞位置调整水平速度
        const hitPos = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
        ball.dx = hitPos * 6;
    }
    
    // 弹珠与砖块碰撞检测
    for (let c = 0; c < bricks.length; c++) {
        for (let r = 0; r < bricks[c].length; r++) {
            const brick = bricks[c][r];
            if (brick.status === 1) {
                if (ball.x > brick.x && 
                    ball.x < brick.x + brick.width && 
                    ball.y > brick.y && 
                    ball.y < brick.y + brick.height) {
                    ball.dy = -ball.dy;
                    brick.status = 0;
                    score += 10;
                    document.getElementById('score').textContent = score;
                    
                    // 检查是否所有砖块都被消除
                    checkWin();
                }
            }
        }
    }
    
    // 弹珠掉落检测
    if (ball.y + ball.radius > canvas.height) {
        lives--;
        document.getElementById('lives').textContent = lives;
        
        if (lives === 0) {
            gameOver();
        } else {
            resetBall();
        }
    }
    
    // 绘制游戏
    draw();
}

// 暂停游戏
function pauseGame() {
    if (isGameRunning && !isPaused) {
        isPaused = true;
        clearInterval(gameInterval);
        document.getElementById('pauseButton').textContent = '继续游戏';
    } else if (isGameRunning && isPaused) {
        isPaused = false;
        gameInterval = setInterval(updateGame, 10);
        document.getElementById('pauseButton').textContent = '暂停游戏';
    }
}

// 重置游戏
function resetGame() {
    clearInterval(gameInterval);
    initGame();
}

// 重置弹珠位置
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height - 30;
    ball.dx = 4;
    ball.dy = -4;
}

// 检查是否获胜
function checkWin() {
    let allBricksCleared = true;
    for (let c = 0; c < bricks.length; c++) {
        for (let r = 0; r < bricks[c].length; r++) {
            if (bricks[c][r].status === 1) {
                allBricksCleared = false;
                break;
            }
        }
        if (!allBricksCleared) break;
    }
    
    if (allBricksCleared) {
        alert('恭喜你获胜！得分: ' + score);
        gameOver();
    }
}

// 游戏结束
function gameOver() {
    clearInterval(gameInterval);
    isGameRunning = false;
    document.getElementById('startButton').textContent = '重新开始';
    alert('游戏结束！最终得分: ' + score);
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制弹珠
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ball.color;
    ctx.fill();
    ctx.closePath();
    
    // 绘制 paddle
    ctx.beginPath();
    ctx.rect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.fillStyle = paddle.color;
    ctx.fill();
    ctx.closePath();
    
    // 绘制砖块
    for (let c = 0; c < bricks.length; c++) {
        for (let r = 0; r < bricks[c].length; r++) {
            const brick = bricks[c][r];
            if (brick.status === 1) {
                ctx.beginPath();
                ctx.rect(brick.x, brick.y, brick.width, brick.height);
                ctx.fillStyle = brick.color;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
    
    // 绘制得分和生命值
    ctx.font = '16px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'left';
    ctx.fillText('得分: ' + score, 20, 30);
    ctx.textAlign = 'right';
    ctx.fillText('生命: ' + lives, canvas.width - 20, 30);
}

// 页面加载完成后初始化游戏
window.onload = initGame;