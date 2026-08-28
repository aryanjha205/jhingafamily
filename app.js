document.addEventListener("DOMContentLoaded", () => {
    const grid = document.querySelector(".grid");
    const scoreDisplay = document.getElementById("score");
    const movesDisplay = document.getElementById("moves");
    const startScreen = document.getElementById("start-screen");
    const gameOverScreen = document.getElementById("game-over-screen");
    const gameContainer = document.querySelector(".game-container");
    const startButton = document.getElementById("start-button");
    const restartButton = document.getElementById("restart-button");
    const finalScoreDisplay = document.getElementById("final-score");
    const startHighScoreDisplay = document.getElementById("start-high-score");
    const endHighScoreDisplay = document.getElementById("end-high-score");

    const width = 4;
    const squares = [];
    let score = 0;
    let moves = 20;
    let isGameOver = false;
    let highScore = localStorage.getItem("jhingaHighScore") || 0;
    startHighScoreDisplay.textContent = highScore;

    const clashSound = new Audio('ooh-123103.mp3');

    const candyColors = [
        "url('icon1.png')",
        "url('icon2.png')",
        "url('icon3.png')",
        "url('icon4.png')"
    ];

    // Game Initialization
    function startGame() {
        score = 0;
        moves = 20;
        isGameOver = false;
        scoreDisplay.textContent = score;
        movesDisplay.textContent = moves;
        startHighScoreDisplay.textContent = highScore;
        startScreen.classList.add("hidden");
        gameOverScreen.classList.add("hidden");
        gameContainer.classList.remove("hidden");
        
        // Display high score on start if needed
        console.log("High Score:", highScore);
        
        if (squares.length === 0) {
            createBoard();
        } else {
            resetBoard();
        }
    }

    function createBoard() {
        for (let i = 0; i < width * width; i++) {
            const square = document.createElement("div");
            square.setAttribute("draggable", true);
            square.setAttribute("id", i);
            let randomColor = Math.floor(Math.random() * candyColors.length);
            square.style.backgroundImage = candyColors[randomColor];
            grid.appendChild(square);
            squares.push(square);
            
            // Mouse Events
            square.addEventListener("dragstart", dragStart);
            square.addEventListener("dragend", dragEnd);
            square.addEventListener("dragover", dragOver);
            square.addEventListener("dragenter", dragEnter);
            square.addEventListener("dragleave", dragLeave);
            square.addEventListener("drop", dragDrop);

            // Touch Events
            addTouchEvents(square);
        }
    }

    function resetBoard() {
        squares.forEach(square => {
            let randomColor = Math.floor(Math.random() * candyColors.length);
            square.style.backgroundImage = candyColors[randomColor];
        });
    }

    function endGame() {
        isGameOver = true;
        finalScoreDisplay.textContent = score;
        
        if (score > highScore) {
            highScore = score;
            localStorage.setItem("jhingaHighScore", highScore);
        }
        endHighScoreDisplay.textContent = highScore;
        
        gameOverScreen.classList.remove("hidden");
    }

    // Input Handling
    let colorBeingDragged, colorBeingReplaced, squareIdBeingDragged, squareIdBeingReplaced;
    let touchStartX, touchStartY;

    function addTouchEvents(square) {
        square.addEventListener("touchstart", (e) => {
            if (isGameOver) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            squareIdBeingDragged = parseInt(square.id);
            colorBeingDragged = square.style.backgroundImage;
        }, { passive: true });

        square.addEventListener("touchend", (e) => {
            if (isGameOver) return;
            let dx = e.changedTouches[0].clientX - touchStartX;
            let dy = e.changedTouches[0].clientY - touchStartY;

            if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
                if (Math.abs(dx) > Math.abs(dy)) {
                    squareIdBeingReplaced = dx > 0 ? squareIdBeingDragged + 1 : squareIdBeingDragged - 1;
                } else {
                    squareIdBeingReplaced = dy > 0 ? squareIdBeingDragged + width : squareIdBeingDragged - width;
                }
                completeMove();
            }
        }, { passive: true });
    }

    function dragStart() {
        if (isGameOver) return;
        colorBeingDragged = this.style.backgroundImage;
        squareIdBeingDragged = parseInt(this.id);
    }

    function dragOver(e) { e.preventDefault(); }
    function dragEnter(e) { e.preventDefault(); }
    function dragLeave() {}
    function dragDrop() {
        colorBeingReplaced = this.style.backgroundImage;
        squareIdBeingReplaced = parseInt(this.id);
        completeMove();
    }

    function completeMove() {
        if (isGameOver) return;
        let validMoves = [
            squareIdBeingDragged - 1,
            squareIdBeingDragged - width,
            squareIdBeingDragged + 1,
            squareIdBeingDragged + width,
        ];
        
        let col = squareIdBeingDragged % width;
        if (squareIdBeingReplaced === squareIdBeingDragged + 1 && col === width - 1) return;
        if (squareIdBeingReplaced === squareIdBeingDragged - 1 && col === 0) return;

        if (validMoves.includes(squareIdBeingReplaced)) {
            squares[squareIdBeingReplaced].style.backgroundImage = colorBeingDragged;
            squares[squareIdBeingDragged].style.backgroundImage = colorBeingReplaced;
            
            moves--;
            movesDisplay.textContent = moves;
            if (moves <= 0) setTimeout(endGame, 500);
        }
    }

    function dragEnd() {
        // Reset if needed
    }

    // Logic
    function moveDown() {
        for (let i = 0; i < width * (width - 1); i++) {
            if (squares[i + width].style.backgroundImage === "") {
                squares[i + width].style.backgroundImage = squares[i].style.backgroundImage;
                squares[i].style.backgroundImage = "";
            }
        }
        for (let i = 0; i < width; i++) {
            if (squares[i].style.backgroundImage === "") {
                let randomColor = Math.floor(Math.random() * candyColors.length);
                squares[i].style.backgroundImage = candyColors[randomColor];
            }
        }
    }

    function checkMatches() {
        // Rows
        for (let i = 0; i < width * width; i++) {
            let rowOfThree = [i, i + 1, i + 2];
            let decidedColor = squares[i].style.backgroundImage;
            if (i % width < width - 2 && decidedColor !== "") {
                if (rowOfThree.every(index => squares[index].style.backgroundImage === decidedColor)) {
                    score += 10;
                    scoreDisplay.textContent = score;
                    playClashSound();
                    rowOfThree.forEach(index => {
                        createFlash(squares[index]);
                        squares[index].style.backgroundImage = "";
                    });
                }
            }
        }
        // Columns
        for (let i = 0; i < width * (width - 2); i++) {
            let columnOfThree = [i, i + width, i + width * 2];
            let decidedColor = squares[i].style.backgroundImage;
            if (decidedColor !== "") {
                if (columnOfThree.every(index => squares[index].style.backgroundImage === decidedColor)) {
                    score += 10;
                    scoreDisplay.textContent = score;
                    playClashSound();
                    columnOfThree.forEach(index => {
                        createFlash(squares[index]);
                        squares[index].style.backgroundImage = "";
                    });
                }
            }
        }
    }

    function createFlash(element) {
        element.style.transform = "scale(1.2)";
        element.style.filter = "brightness(2)";
        setTimeout(() => {
            element.style.transform = "scale(1)";
            element.style.filter = "brightness(1)";
        }, 200);
    }

    function explode(index) {
        let adjacent = [
            index - 1, index + 1, 
            index - width, index + width,
            index - width - 1, index - width + 1,
            index + width - 1, index + width + 1
        ];
        
        adjacent.forEach(adjIndex => {
            if (adjIndex >= 0 && adjIndex < width * width) {
                if (squares[adjIndex].style.backgroundImage !== "") {
                    createFlash(squares[adjIndex]);
                    squares[adjIndex].style.backgroundImage = "";
                    score += 5;
                }
            }
        });
        scoreDisplay.textContent = score;
        playClashSound();
    }

    function playClashSound() {
        clashSound.currentTime = 0;
        clashSound.play().catch(e => console.log("Audio play prevented:", e));
    }

    // Event Listeners
    startButton.addEventListener("click", startGame);
    restartButton.addEventListener("click", startGame);

    window.setInterval(function () {
        if (!isGameOver) {
            checkMatches();
            moveDown();
        }
    }, 150);
});
