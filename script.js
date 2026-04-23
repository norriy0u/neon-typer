// ===== NeonTyper - Cyberpunk Typing Challenge =====

const wordBank = [
    "cyber","neon","matrix","quantum","neural","synapse","cipher","protocol","firewall","decrypt",
    "binary","virtual","hologram","plasma","vector","pixel","glitch","daemon","kernel","render",
    "compile","runtime","buffer","stream","cloud","server","cache","proxy","socket","thread",
    "async","promise","module","script","deploy","docker","react","node","parse","query",
    "debug","stack","merge","clone","push","pull","fetch","hash","token","login",
    "surge","pulse","volt","flux","byte","data","code","link","scan","hack",
    "echo","null","void","loop","fork","pipe","root","host","port","ping",
    "drift","spark","blaze","storm","shade","frost","blade","steel","chrome","titan",
    "omega","alpha","delta","sigma","gamma","theta","prism","nexus","helix","orbit",
    "laser","photon","quark","tesla","hydra","venom","rogue","phantom","shadow","cipher"
];

let state = {
    words: [],
    currentIndex: 0,
    correctCount: 0,
    incorrectCount: 0,
    combo: 0,
    maxCombo: 0,
    timeLeft: 30,
    timer: null,
    started: false,
    highScore: parseInt(localStorage.getItem('neontyper_high') || '0'),
    totalGames: parseInt(localStorage.getItem('neontyper_games') || '0')
};

// DOM refs
const introScreen = document.getElementById('intro-screen');
const gameScreen = document.getElementById('game-screen');
const resultsScreen = document.getElementById('results-screen');
const startBtn = document.getElementById('start-btn');
const retryBtn = document.getElementById('retry-btn');
const wordDisplay = document.getElementById('word-display');
const typeInput = document.getElementById('type-input');
const wpmDisplay = document.getElementById('wpm-display');
const timerDisplay = document.getElementById('timer-display');
const accuracyDisplay = document.getElementById('accuracy-display');
const progressFill = document.getElementById('progress-fill');
const comboDisplay = document.getElementById('combo-display');
const comboCount = document.getElementById('combo-count');
const bgAudio = document.getElementById('bg-audio');
const matrixCanvas = document.getElementById('matrix-rain');

// Show stored stats
document.getElementById('high-score').textContent = state.highScore;
document.getElementById('total-games').textContent = state.totalGames;

// ===== Matrix Rain =====
function initMatrixRain() {
    const ctx = matrixCanvas.getContext('2d');
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコ0123456789@#$%^&*()';
    const fontSize = 14;
    const columns = Math.floor(matrixCanvas.width / fontSize);
    const drops = Array(columns).fill(1);

    function draw() {
        ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
        ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        ctx.fillStyle = '#39ff1440';
        ctx.font = `${fontSize}px monospace`;

        for (let i = 0; i < drops.length; i++) {
            const char = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(char, i * fontSize, drops[i] * fontSize);
            if (drops[i] * fontSize > matrixCanvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
        requestAnimationFrame(draw);
    }
    draw();

    window.addEventListener('resize', () => {
        matrixCanvas.width = window.innerWidth;
        matrixCanvas.height = window.innerHeight;
    });
}
initMatrixRain();

// ===== Game Logic =====
function generateWords(count) {
    const words = [];
    const used = new Set();
    while (words.length < count) {
        const word = wordBank[Math.floor(Math.random() * wordBank.length)];
        if (!used.has(word)) {
            words.push(word);
            used.add(word);
        }
        if (used.size >= wordBank.length) used.clear();
    }
    return words;
}

function renderWords() {
    wordDisplay.innerHTML = state.words.map((w, i) => {
        let cls = 'word';
        if (i === state.currentIndex) cls += ' current';
        else if (i < state.currentIndex) {
            cls += state.wordResults[i] ? ' correct' : ' incorrect';
        }
        return `<span class="${cls}">${w}</span>`;
    }).join('');

    // Auto-scroll to keep current word visible
    const currentEl = wordDisplay.querySelector('.word.current');
    if (currentEl) {
        currentEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function startGame() {
    state = {
        ...state,
        words: generateWords(60),
        wordResults: [],
        currentIndex: 0,
        correctCount: 0,
        incorrectCount: 0,
        combo: 0,
        maxCombo: 0,
        timeLeft: 30,
        started: false
    };

    introScreen.classList.remove('active');
    resultsScreen.classList.remove('active');
    gameScreen.classList.add('active');

    renderWords();
    typeInput.value = '';
    typeInput.focus();
    wpmDisplay.textContent = '0';
    timerDisplay.textContent = '30';
    accuracyDisplay.textContent = '100%';
    progressFill.style.width = '100%';
    comboDisplay.classList.remove('active');

    // Start audio
    bgAudio.volume = 0.4;
    bgAudio.play().catch(() => {});

    // Timer starts on first keystroke
}

function startTimer() {
    state.startTime = Date.now();
    state.timer = setInterval(() => {
        state.timeLeft--;
        timerDisplay.textContent = state.timeLeft;
        progressFill.style.width = `${(state.timeLeft / 30) * 100}%`;

        // Update WPM live
        const elapsed = (Date.now() - state.startTime) / 60000;
        if (elapsed > 0) {
            const wpm = Math.round(state.correctCount / elapsed);
            wpmDisplay.textContent = wpm;
        }

        if (state.timeLeft <= 0) {
            endGame();
        }

        // Visual urgency
        if (state.timeLeft <= 10) {
            progressFill.style.background = 'linear-gradient(90deg, #ff2d95, #ff6b00)';
        }
    }, 1000);
}

function endGame() {
    clearInterval(state.timer);
    gameScreen.classList.remove('active');
    resultsScreen.classList.add('active');

    const elapsed = (Date.now() - state.startTime) / 60000;
    const wpm = elapsed > 0 ? Math.round(state.correctCount / elapsed) : 0;
    const total = state.correctCount + state.incorrectCount;
    const accuracy = total > 0 ? Math.round((state.correctCount / total) * 100) : 0;

    document.getElementById('final-wpm').textContent = wpm;
    document.getElementById('final-accuracy').textContent = accuracy + '%';
    document.getElementById('final-words').textContent = state.correctCount;
    document.getElementById('final-combo').textContent = state.maxCombo;

    // Rank
    const rankDisplay = document.getElementById('rank-display');
    let rank = { icon: '🔰', text: 'SCRIPT KIDDIE' };
    if (wpm >= 20) rank = { icon: '⚡', text: 'CIRCUIT RUNNER' };
    if (wpm >= 35) rank = { icon: '🔥', text: 'CODE BREAKER' };
    if (wpm >= 50) rank = { icon: '💎', text: 'NEURAL HACKER' };
    if (wpm >= 70) rank = { icon: '🏆', text: 'MAINFRAME GOD' };
    rankDisplay.querySelector('.rank-icon').textContent = rank.icon;
    rankDisplay.querySelector('.rank-text').textContent = rank.text;

    // Save stats
    if (wpm > state.highScore) {
        state.highScore = wpm;
        localStorage.setItem('neontyper_high', wpm.toString());
    }
    state.totalGames++;
    localStorage.setItem('neontyper_games', state.totalGames.toString());
    document.getElementById('high-score').textContent = state.highScore;
    document.getElementById('total-games').textContent = state.totalGames;
}

function updateCombo(correct) {
    if (correct) {
        state.combo++;
        if (state.combo > state.maxCombo) state.maxCombo = state.combo;
        comboCount.textContent = state.combo;

        if (state.combo >= 3) {
            comboDisplay.classList.add('active');
            if (state.combo >= 10) {
                comboDisplay.classList.add('fire');
            } else {
                comboDisplay.classList.remove('fire');
            }
            // Pop animation
            comboCount.style.animation = 'none';
            void comboCount.offsetWidth;
            comboCount.style.animation = 'comboPulse 0.3s ease';
        }
    } else {
        state.combo = 0;
        comboDisplay.classList.remove('active', 'fire');
    }
}

// ===== Input handling =====
typeInput.addEventListener('input', (e) => {
    if (!state.started) {
        state.started = true;
        startTimer();
    }
});

typeInput.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        const typed = typeInput.value.trim().toLowerCase();
        if (!typed) return;

        const target = state.words[state.currentIndex];
        const correct = typed === target;
        state.wordResults[state.currentIndex] = correct;

        if (correct) {
            state.correctCount++;
        } else {
            state.incorrectCount++;
            // Screen shake
            document.body.classList.add('shake');
            setTimeout(() => document.body.classList.remove('shake'), 300);
        }

        updateCombo(correct);

        // Accuracy
        const total = state.correctCount + state.incorrectCount;
        accuracyDisplay.textContent = Math.round((state.correctCount / total) * 100) + '%';

        state.currentIndex++;
        typeInput.value = '';

        // Add more words if running low
        if (state.currentIndex >= state.words.length - 5) {
            state.words = state.words.concat(generateWords(20));
        }

        renderWords();
    }
});

// ===== Buttons =====
startBtn.addEventListener('click', startGame);
retryBtn.addEventListener('click', startGame);

// Prevent zoom on double-tap
document.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) e.preventDefault();
}, { passive: false });
