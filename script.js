let leftNumber = 0;
let rightNumber = 0;
let score = 0;
let canAnswer = true;

// Audio Context for sound effects
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    if (type === 'correct') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        oscillator.frequency.exponentialRampToValueAtTime(880.00, audioCtx.currentTime + 0.1); // A5
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    } else {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
        oscillator.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    }
}

function generateQuestion() {
    canAnswer = true;
    document.getElementById('next-btn').classList.remove('visible');
    
    // Hide hints for new question
    document.getElementById('app').classList.remove('show-hints');
    document.getElementById('hint-btn').innerText = 'ヒントをみる（りんごの図）';
    
    // Generate numbers up to 999
    leftNumber = Math.floor(Math.random() * 1000);
    rightNumber = Math.floor(Math.random() * 1000);

    // Ensure they are not the same
    if (leftNumber === rightNumber) rightNumber = (rightNumber + 1) % 1000;

    updateUI();
}

function toggleHint() {
    const app = document.getElementById('app');
    const btn = document.getElementById('hint-btn');
    if (app.classList.contains('show-hints')) {
        app.classList.remove('show-hints');
        btn.innerText = 'ヒントをみる（りんごの図）';
    } else {
        app.classList.add('show-hints');
        btn.innerText = 'ヒントをかくす';
    }
}

function updateUI() {
    document.getElementById('number-left').innerText = leftNumber.toLocaleString();
    document.getElementById('number-right').innerText = rightNumber.toLocaleString();
    
    renderVisuals('visual-left', leftNumber);
    renderVisuals('visual-right', rightNumber);
}

function renderVisuals(containerId, number) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    let remaining = number;
    
    const units = [
        { value: 100, asset: 'apple_case_100.png', label: '100の まとまり（ケース）' },
        { value: 10, asset: 'apple_1.png', label: '10の まとまり（はこ）' },
        { value: 1, asset: 'apple_1.png', label: '1の まとまり（りんご）' }
    ];

    units.forEach(unit => {
        const count = Math.floor(remaining / unit.value);
        remaining %= unit.value;
        
        const group = document.createElement('div');
        group.className = `unit-group group-${unit.value}`;
        if (count === 0) group.classList.add('is-empty');

        if (unit.value === 10) {
            // Specialized rendering for 10: Boxes containing exactly 10 apples each
            for (let i = 0; i < count; i++) {
                const box = document.createElement('div');
                box.className = 'apple-box';
                // Add exactly 10 apples to each box
                for (let j = 0; j < 10; j++) {
                    const apple = document.createElement('img');
                    apple.src = `assets/${unit.asset}`;
                    apple.className = 'tiny-apple';
                    box.appendChild(apple);
                }
                group.appendChild(box);
            }
        } else {
            // Normal rendering for 100 and 1
            for (let i = 0; i < count; i++) {
                const img = document.createElement('img');
                img.src = `assets/${unit.asset}`;
                img.className = `asset-${unit.value}`;
                group.appendChild(img);
            }
        }
        
        container.appendChild(group);
    });
}

function checkAnswer(side) {
    if (!canAnswer) return;
    
    const isLeftBigger = leftNumber > rightNumber;
    const isCorrect = (side === 'left' && isLeftBigger) || (side === 'right' && !isLeftBigger);
    
    showFeedback(isCorrect);
    
    if (isCorrect) {
        score += 10;
        document.getElementById('score').innerText = score;
        playSound('correct');
        document.getElementById('next-btn').classList.add('visible');
        canAnswer = false;
    } else {
        playSound('incorrect');
        // Shake the panel
        const panel = document.getElementById(`panel-${side}`);
        panel.style.animation = 'shake 0.5s';
        setTimeout(() => panel.style.animation = '', 500);
    }
}

function showFeedback(isCorrect) {
    const overlay = document.getElementById('feedback-overlay');
    const icon = document.getElementById('feedback-icon');
    const text = document.getElementById('feedback-text');
    
    overlay.classList.remove('hidden');
    
    if (isCorrect) {
        icon.innerText = '⭕';
        icon.className = 'correct';
        text.innerText = 'せいかい！';
        text.className = 'correct';
        
        // Hide after 1.5s
        setTimeout(() => {
            overlay.classList.add('hidden');
        }, 1000);
    } else {
        icon.innerText = '❌';
        icon.className = 'incorrect';
        text.innerText = 'ざんねん！ もういちど';
        text.className = 'incorrect';
        
        setTimeout(() => {
            overlay.classList.add('hidden');
        }, 1000);
    }
}

function nextQuestion() {
    generateQuestion();
}

// Global shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Initialize
window.onload = generateQuestion;
