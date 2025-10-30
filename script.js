// 게임 보드 크기 및 블록 크기
const ROWS = 20;
const COLUMNS = 10;
const BLOCK_SIZE = 30;

// 블록 색상 정의
const COLORS = [
    '#000', // 빈 칸
    '#FF5733', // I
    '#33FF57', // O
    '#3357FF', // T
    '#FF33A8', // S
    '#FF5733', // Z
    '#33A8FF', // L
    '#A8FF33', // J
];

// 테트로미노 모양들
const tetrominos = [
    [[1, 1, 1, 1]],  // I
    [[1, 1], [1, 1]], // O
    [[0, 1, 0], [1, 1, 1]], // T
    [[1, 1, 0], [0, 1, 1]], // S
    [[0, 1, 1], [1, 1, 0]], // Z
    [[1, 0, 0], [1, 1, 1]], // L
    [[0, 0, 1], [1, 1, 1]]  // J
];

// 게임 초기화
const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
let board = Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0));
let currentTetromino, currentPosition;
let gameOver = false;
let score = 0;
let dropInterval = 1000;
let dropTimer;
let moveDirection = { left: false, right: false, down: false, rotate: false };

// 테트로미노 그리기
function drawTetromino() {
    const shape = currentTetromino.shape;
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                ctx.fillStyle = currentTetromino.color;
                ctx.fillRect((currentPosition.x + col) * BLOCK_SIZE, (currentPosition.y + row) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        }
    }
}

// 게임 보드 그리기
function drawBoard() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLUMNS; col++) {
            ctx.fillStyle = COLORS[board[row][col]];
            ctx.fillRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            ctx.strokeStyle = '#000';
            ctx.strokeRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
    }
}

// 테트로미노 생성
function generateTetromino() {
    const rand = Math.floor(Math.random() * tetrominos.length);
    const shape = tetrominos[rand];
    currentTetromino = {
        shape,
        color: COLORS[rand + 1]
    };
    currentPosition = { x: Math.floor(COLUMNS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

// 유효한 이동 확인
function isValidMove(offsetX, offsetY, newShape = currentTetromino.shape) {
    for (let row = 0; row < newShape.length; row++) {
        for (let col = 0; col < newShape[row].length; col++) {
            if (newShape[row][col]) {
                const newX = currentPosition.x + col + offsetX;
                const newY = currentPosition.y + row + offsetY;
                if (newX < 0 || newX >= COLUMNS || newY >= ROWS || board[newY] && board[newY][newX]) {
                    return false;
                }
            }
        }
    }
    return true;
}

// 회전하기
function rotateTetromino() {
    const newShape = currentTetromino.shape[0].map((_, i) => currentTetromino.shape.map(row => row[i]));
    if (isValidMove(0, 0, newShape)) {
        currentTetromino.shape = newShape;
    }
}

// 테트로미노 떨어뜨리기
function dropTetromino() {
    if (isValidMove(0, 1)) {
        currentPosition.y++;
    } else {
        placeTetromino();
        checkFullLines();
        if (gameOver) {
            alert('게임 오버!');
            resetGame();
        } else {
            generateTetromino();
        }
    }
}

// 테트로미노 착지 처리
function placeTetromino() {
    const shape = currentTetromino.shape;
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                board[currentPosition.y + row][currentPosition.x + col] = tetrominos.indexOf(currentTetromino.shape) + 1;
            }
        }
    }
}

// 줄 지우기
function checkFullLines() {
    for (let row = 0; row < ROWS; row++) {
        if (board[row].every(cell => cell !== 0)) {
            board.splice(row, 1);
            board.unshift(Array(COLUMNS).fill(0));
            score += 100;
            document.getElementById('score').textContent = `Score: ${score}`;
        }
    }
}

// 게임 리셋
function resetGame() {
    board = Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0));
    score = 0;
    document.getElementById('score').textContent = `Score: ${score}`;
    gameOver = false;
    generateTetromino();
}

// 키 입력 처리
function moveTetromino(event) {
    if (gameOver) return;
    if (event.key === 'ArrowLeft') {
        if (isValidMove(-1, 0)) {
            currentPosition.x--;
        }
    } else if (event.key === 'ArrowRight') {
        if (isValidMove(1, 0)) {
            currentPosition.x++;
        }
    } else if (event.key === 'ArrowDown') {
        dropTetromino();
    } else if (event.key === 'ArrowUp') {
        rotateTetromino();
    }
}

// 게임 시작
function startGame() {
    generateTetromino();
    dropTimer = setInterval(update, dropInterval); // 일정 시간마다 update 호출
}

// 게임 업데이트 함수
function update() {
    if (gameOver) return;
    dropTetromino();  // 테트로미노가 아래로 떨어짐
    drawBoard();      // 게임 보드 그리기
    drawTetromino();  // 현재 테트로미노 그리기
}

// 이벤트 리스너 추가
document.addEventListener('keydown', moveTetromino);

// 게임 시작
startGame();
