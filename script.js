// ============================================
// DOM ELEMENT REFERENCES
// ============================================

let board = document.querySelector(".board");
let startButton = document.querySelector(".start-btn");
let modal = document.querySelector(".modal");
let startGame = document.querySelector(".start-game");
let GameOver = document.querySelector(".Game-over");
let restartButton = document.querySelector(".restart-btn");
let scoreElement = document.querySelector("#score");
let highScoreElement = document.querySelector("#highscore");
let timerElement = document.querySelector("#time");

// ============================================
// GAME CONFIGURATION
// ============================================

// Define the size of each block in pixels
let blockHeight = 50;
let blockWidth = 50;

// ============================================
// GAME STATE VARIABLES
// ============================================

// Track current score
let score = 0;

// Timer in format "minutes-seconds"
let time = `00-00`;

// Load high score from localStorage, default to 0 if not found
let highScore = localStorage.getItem("highScore") || 0;
// Display the saved high score on page load
highScoreElement.innerText = highScore;

// Calculate number of columns and rows based on board dimensions
let cols = Math.floor(board.clientWidth / blockWidth);
let rows = Math.floor(board.clientHeight / blockHeight);

// Store interval IDs for game loop and timer control
let intervalID = null;
let TimerIntervalID = null;

// Object to store references to all block elements by their coordinates
let blocks = [];

// Initialize snake with one segment at position (2, 5)
let snake = [
    {x: 2, y: 5}
];

// Initialize food at a random position on the board
let food = generateFood();

// Current direction of snake movement
let direction = "right";

// ============================================
// GRID GENERATION
// ============================================

// Create the game grid by generating block elements
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        // Create a new div element for each block
        let block = document.createElement("div");
        block.classList.add("block");
        board.appendChild(block);
        
        // Store block reference using coordinates as key (e.g., "5:3")
        blocks[`${row}:${col}`] = block;
    }
}

// ============================================
// MAIN GAME LOGIC
// ============================================


function generateFood() {
    let newFood;

    do {
        newFood = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        };
    } while (
        snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        )
    );

    return newFood;
}


// Main game render function - updates snake position and checks collisions
function render() {
    let head = null;

    // Add visual styling to the food block
    blocks[`${food.x}:${food.y}`].classList.add("food");

    // Calculate new head position based on current direction
    if (direction === "left") {
        head = {x: snake[0].x, y: snake[0].y - 1};
    }
    else if (direction === "right") {
        head = {x: snake[0].x, y: snake[0].y + 1};
    }
    else if (direction === "up") {
        head = {x: snake[0].x - 1, y: snake[0].y};
    }
    else if (direction === "down") {
        head = {x: snake[0].x + 1, y: snake[0].y};
    }

    // Check for wall collision (out of bounds)
    if (head.x < 0 || head.y < 0 || head.x >= rows || head.y >= cols) {
        // Stop the game loop
        clearInterval(intervalID);
        
        // Show game over screen
        modal.style.display = "flex";
        startGame.style.display = "none";
        GameOver.style.display = "flex";
        return;
    }

    // Check if snake ate the food
    if (head.x === food.x && head.y === food.y) {
        // Remove food styling from current position
        blocks[`${food.x}:${food.y}`].classList.remove("food");
        
        // Generate new food at random position
        food = generateFood();
        
        // Grow snake by adding new head (no pop needed this time)
        snake.unshift(head);

        // Increase score by 10 points
        score += 10;
        scoreElement.innerText = score;

        // Update high score if current score exceeds it
        if (score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore.toString());
        }
    }

    // Remove visual styling from all snake segments (clear previous position)
    snake.forEach(segment => {
        blocks[`${segment.x}:${segment.y}`].classList.remove("fill");
    });

    // Move snake by adding new head and removing tail
    snake.unshift(head);
    snake.pop();

    // Add visual styling to all snake segments in new positions
    snake.forEach(segment => {
        blocks[`${segment.x}:${segment.y}`].classList.add("fill");
    });
}

// ============================================
// EVENT HANDLERS
// ============================================

// Start button click event - begins the game
startButton.addEventListener("click", () => {
    // Hide the start modal
    modal.style.display = "none";
    
    // Start game loop - render function called every 300ms
    intervalID = setInterval(() => {
        render();
    }, 150);

    // Start timer - updates every 1000ms (1 second)
    TimerIntervalID = setInterval(() => {
        // Split time string and convert to numbers
        let [min, sec] = time.split("-").map(Number);

        // Increment time (roll over seconds to minutes at 59)
        if (sec == 59) {
            min += 1;
            sec = 0;
        }
        else {
            sec += 1;
        }
        
        // Update time string and display
        time = `${min}-${sec}`;
        timerElement.innerText = time;
    }, 1000);  
});

// Restart button click event - resets and restarts the game
restartButton.addEventListener("click", RestartGame);

// Restart game function - resets all game state and starts new game
function RestartGame() {
    // Clear food styling from board
    blocks[`${food.x}:${food.y}`].classList.remove("food");
    
    // Clear all snake segments from board
    snake.forEach(segment => {
        blocks[`${segment.x}:${segment.y}`].classList.remove("fill");
    });

    // Reset score to 0
    score = 0;
    scoreElement.innerText = score;
    
    // Reset timer to 00-00
    time = `00-00`;
    timerElement.innerText = `00-00`;
    
    // Update high score display (in case it changed)
    highScoreElement.innerText = highScore;

    // Hide modal
    modal.style.display = "none";
    
    // Reset snake direction
    direction = "down";
    
    // Reset snake to initial position with one segment
    snake = [{x: 2, y: 5}];
    
    // Generate new food at random position
    food = generateFood();
    
    // Start new game loop
    intervalID = setInterval(() => {
        render();
    }, 150);
}

// Listen for arrow key presses to change snake direction
addEventListener("keydown", (e) => {
    // Prevent moving in opposite direction
    if (e.key === "ArrowLeft" && direction !== "right") {
        direction = "left";
    }
    else if (e.key === "ArrowRight" && direction !== "left") {
        direction = "right";
    }
    else if (e.key === "ArrowUp" && direction !== "down") {
        direction = "up";
    }
    else if (e.key === "ArrowDown" && direction !== "up") {
        direction = "down";
    }
});