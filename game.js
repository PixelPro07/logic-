class LogicGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.isGameActive = false;
        this.currentPattern = [];
        this.correctAnswer = null;
        this.patterns = this.generatePatterns();
        
        // DOM elements
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.timerElement = document.getElementById('timer');
        this.patternDisplay = document.getElementById('patternDisplay');
        this.optionsContainer = document.getElementById('options');
        this.startButton = document.getElementById('startButton');
        this.nextButton = document.getElementById('nextButton');
        this.gameOverScreen = document.getElementById('gameOver');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartButton = document.getElementById('restartButton');
        
        // Event listeners
        this.startButton.addEventListener('click', () => this.startGame());
        this.nextButton.addEventListener('click', () => this.nextPattern());
        this.restartButton.addEventListener('click', () => this.restartGame());
    }
    
    generatePatterns() {
        return [
            {
                // Number sequence
                generate: (level) => {
                    const start = Math.floor(Math.random() * 5) + 1;
                    const increment = Math.floor(Math.random() * 3) + 1;
                    const sequence = [];
                    for (let i = 0; i < 4; i++) {
                        sequence.push(start + (increment * i));
                    }
                    return {
                        sequence,
                        answer: start + (increment * 4),
                        options: this.generateOptions(start + (increment * 4), level)
                    };
                },
                type: 'number'
            },
            {
                // Pattern sequence
                generate: (level) => {
                    const patterns = ['□', '○', '△', '◇'];
                    const sequence = [];
                    const patternLength = Math.min(4, Math.floor(Math.random() * 3) + 2);
                    
                    for (let i = 0; i < patternLength; i++) {
                        sequence.push(patterns[i % patterns.length]);
                    }
                    
                    const answer = patterns[patternLength % patterns.length];
                    return {
                        sequence,
                        answer,
                        options: this.generateSymbolOptions(answer)
                    };
                },
                type: 'symbol'
            },
            {
                // Mathematical sequence
                generate: (level) => {
                    const operations = [
                        (n) => n * 2,
                        (n) => n + 3,
                        (n) => n * n
                    ];
                    const operation = operations[Math.floor(Math.random() * operations.length)];
                    const start = Math.floor(Math.random() * 5) + 1;
                    const sequence = [start];
                    
                    for (let i = 1; i < 4; i++) {
                        sequence.push(operation(sequence[i-1]));
                    }
                    
                    const answer = operation(sequence[sequence.length-1]);
                    return {
                        sequence,
                        answer,
                        options: this.generateOptions(answer, level)
                    };
                },
                type: 'number'
            }
        ];
    }
    
    generateOptions(correct, level) {
        const options = [correct];
        const range = Math.max(5, level * 2);
        
        while (options.length < 4) {
            const option = correct + (Math.random() < 0.5 ? 1 : -1) * Math.floor(Math.random() * range) + 1;
            if (!options.includes(option)) {
                options.push(option);
            }
        }
        
        return this.shuffleArray(options);
    }
    
    generateSymbolOptions(correct) {
        const symbols = ['□', '○', '△', '◇', '★', '♡'];
        const options = [correct];
        
        while (options.length < 4) {
            const symbol = symbols[Math.floor(Math.random() * symbols.length)];
            if (!options.includes(symbol)) {
                options.push(symbol);
            }
        }
        
        return this.shuffleArray(options);
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    startGame() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.isGameActive = true;
        this.updateUI();
        this.startButton.classList.add('hidden');
        this.nextPattern();
        this.startTimer();
    }
    
    startTimer() {
        const timer = setInterval(() => {
            if (this.timeLeft > 0 && this.isGameActive) {
                this.timeLeft--;
                this.timerElement.textContent = this.timeLeft;
            } else if (this.timeLeft === 0) {
                clearInterval(timer);
                this.gameOver();
            }
        }, 1000);
    }
    
    nextPattern() {
        const patternType = this.patterns[Math.floor(Math.random() * this.patterns.length)];
        const { sequence, answer, options } = patternType.generate(this.level);
        
        this.currentPattern = sequence;
        this.correctAnswer = answer;
        
        this.displayPattern(sequence);
        this.displayOptions(options);
        this.nextButton.classList.add('hidden');
    }
    
    displayPattern(pattern) {
        this.patternDisplay.innerHTML = '';
        pattern.forEach(item => {
            const element = document.createElement('div');
            element.className = 'pattern-item';
            element.textContent = item;
            this.patternDisplay.appendChild(element);
        });
    }
    
    displayOptions(options) {
        this.optionsContainer.innerHTML = '';
        options.forEach(option => {
            const button = document.createElement('button');
            button.className = 'option';
            button.textContent = option;
            button.addEventListener('click', () => this.checkAnswer(option));
            this.optionsContainer.appendChild(button);
        });
    }
    
    checkAnswer(selected) {
        const isCorrect = selected === this.correctAnswer;
        
        if (isCorrect) {
            this.score += this.level * 10;
            if (this.score % 50 === 0) {
                this.level++;
            }
            this.updateUI();
            
            // Visual feedback
            const selectedButton = Array.from(this.optionsContainer.children)
                .find(button => button.textContent === selected.toString());
            selectedButton.classList.add('correct');
            
            setTimeout(() => {
                this.nextButton.classList.remove('hidden');
            }, 1000);
        } else {
            const selectedButton = Array.from(this.optionsContainer.children)
                .find(button => button.textContent === selected.toString());
            selectedButton.classList.add('wrong');
            
            setTimeout(() => {
                this.gameOver();
            }, 1000);
        }
        
        // Disable all options after answer
        Array.from(this.optionsContainer.children).forEach(button => {
            button.disabled = true;
        });
    }
    
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
    }
    
    gameOver() {
        this.isGameActive = false;
        this.gameOverScreen.classList.remove('hidden');
        this.finalScoreElement.textContent = this.score;
    }
    
    restartGame() {
        this.gameOverScreen.classList.add('hidden');
        this.startGame();
    }
}

// Initialize game when page loads
window.onload = () => {
    new LogicGame();
};
