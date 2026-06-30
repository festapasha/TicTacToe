
const Gameboard = (function() {
    let board = [];

    const init = () => {
        board = Array(9).fill(null);
    };

    const getBoard = () => [...board];

    const setMark = (index, marker) => {
        if (index < 0 || index > 8) return false;
        if (board[index] !== null) return false;
        board[index] = marker;
        return true;
    };

    const isFull = () => board.every(cell => cell !== null);

    const getEmptyCells = () => {
        return board.map((cell, index) => cell === null ? index : null).filter(i => i !== null);
    };

    const reset = () => {
        init();
    };

   
    init();

    return {
        init,
        getBoard,
        setMark,
        isFull,
        getEmptyCells,
        reset
    };
})();

const Player = (name, marker) => {
    let score = 0;

    const getName = () => name;
    const getMarker = () => marker;
    const getScore = () => score;
    const incrementScore = () => score++;

    return {
        getName,
        getMarker,
        getScore,
        incrementScore
    };
};


const GameController = (function() {
    let player1 = null;
    let player2 = null;
    let currentPlayer = null;
    let gameOver = false;
    let winner = null;
    let moveCount = 0;

    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], 
        [0, 3, 6], [1, 4, 7], [2, 5, 8], 
        [0, 4, 8], [2, 4, 6] 
    ];

    const init = (name1, name2) => {
        player1 = Player(name1 || 'Player 1', 'X');
        player2 = Player(name2 || 'Player 2', 'O');
        currentPlayer = player1;
        gameOver = false;
        winner = null;
        moveCount = 0;
        Gameboard.reset();
    };

    const getCurrentPlayer = () => currentPlayer;
    const getPlayer1 = () => player1;
    const getPlayer2 = () => player2;
    const isGameOver = () => gameOver;
    const getWinner = () => winner;
    const getMoveCount = () => moveCount;

    const switchPlayer = () => {
        currentPlayer = currentPlayer === player1 ? player2 : player1;
    };

    const checkWinner = () => {
        const board = Gameboard.getBoard();

        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return {
                    winner: board[a],
                    pattern: pattern
                };
            }
        }
        return null;
    };

    const playTurn = (index) => {
        if (gameOver) return { success: false, message: 'Game is already over!' };
        if (!currentPlayer) return { success: false, message: 'Game not initialized!' };

        const marker = currentPlayer.getMarker();
        const success = Gameboard.setMark(index, marker);

        if (!success) {
            return { success: false, message: 'That spot is already taken!' };
        }

        moveCount++;

        
        const result = checkWinner();
        if (result) {
            gameOver = true;
            const winningPlayer = result.winner === player1.getMarker() ? player1 : player2;
            winner = winningPlayer;
            winningPlayer.incrementScore();
            return {
                success: true,
                gameOver: true,
                winner: winningPlayer,
                winPattern: result.pattern,
                message: `${winningPlayer.getName()} wins!`
            };
        }

  
        if (Gameboard.isFull()) {
            gameOver = true;
            winner = null;
            return {
                success: true,
                gameOver: true,
                winner: null,
                message: "It's a tie!"
            };
        }

      
        switchPlayer();
        return {
            success: true,
            gameOver: false,
            currentPlayer: currentPlayer,
            message: `${currentPlayer.getName()}'s turn (${currentPlayer.getMarker()})`
        };
    };

    const reset = () => {
        Gameboard.reset();
        currentPlayer = player1;
        gameOver = false;
        winner = null;
        moveCount = 0;
    };

    return {
        init,
        getCurrentPlayer,
        getPlayer1,
        getPlayer2,
        isGameOver,
        getWinner,
        getMoveCount,
        playTurn,
        reset
    };
})();

const DisplayController = (function() {
    const boardElement = document.getElementById('board');
    const statusElement = document.getElementById('status');
    const setupElement = document.getElementById('setup');
    const gameAreaElement = document.getElementById('gameArea');
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');
    const player1Input = document.getElementById('player1Name');
    const player2Input = document.getElementById('player2Name');

    let cellElements = [];
    let currentGameOver = false;

    const renderBoard = () => {
        const board = Gameboard.getBoard();
        boardElement.innerHTML = '';

        board.forEach((value, index) => {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            if (value === 'X') cell.classList.add('x');
            if (value === 'O') cell.classList.add('o');
            if (value !== null) cell.classList.add('taken');
            cell.textContent = value || '';
            cell.dataset.index = index;
            cell.addEventListener('click', () => handleCellClick(index));
            boardElement.appendChild(cell);
        });

        cellElements = document.querySelectorAll('.cell');
    };

    const updateStatus = (message) => {
        statusElement.textContent = message;
    };

    const highlightWinner = (pattern) => {
        if (!pattern) return;
        cellElements.forEach((cell, index) => {
            if (pattern.includes(index)) {
                cell.classList.add('winner');
            }
        });
    };

    const handleCellClick = (index) => {
        if (currentGameOver) return;

        const result = GameController.playTurn(index);

        if (!result.success) {
            
            statusElement.textContent = result.message;
            return;
        }

        renderBoard();

        if (result.gameOver) {
            currentGameOver = true;
            if (result.winner) {
                highlightWinner(result.winPattern);
                updateStatus(`🎉 ${result.winner.getName()} wins! 🎉`);
            } else {
                updateStatus("🤝 It's a tie! 🤝");
            }
        } else {
            updateStatus(result.message);
        }
    };

    const startGame = () => {
        const name1 = player1Input.value.trim() || 'Player 1';
        const name2 = player2Input.value.trim() || 'Player 2';

        GameController.init(name1, name2);
        currentGameOver = false;
        renderBoard();
        const currentPlayer = GameController.getCurrentPlayer();
        updateStatus(`${currentPlayer.getName()}'s turn (${currentPlayer.getMarker()})`);

        setupElement.style.display = 'none';
        gameAreaElement.style.display = 'block';
    };

    const restartGame = () => {
        GameController.reset();
        currentGameOver = false;
        renderBoard();
        const currentPlayer = GameController.getCurrentPlayer();
        updateStatus(`${currentPlayer.getName()}'s turn (${currentPlayer.getMarker()})`);
    };

   
    startBtn.addEventListener('click', startGame);

    restartBtn.addEventListener('click', restartGame);


    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && setupElement.style.display !== 'none') {
            startGame();
        }
    });

    
    renderBoard();

    return {
        startGame,
        restartGame,
        renderBoard,
        updateStatus
    };
})();

