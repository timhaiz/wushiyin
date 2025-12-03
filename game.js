// 游戏状态管理
const gameState = {
    currentMode: null,
    score: 0,
    correctAnswers: 0,
    totalAttempts: 0,
    streak: 0,
    learnedKana: new Set(),
    currentKana: null,
    speechSynth: window.speechSynthesis
};

// DOM元素
const gameArea = document.getElementById('game-area');
const totalScoreEl = document.getElementById('total-score');
const accuracyEl = document.getElementById('accuracy');
const streakEl = document.getElementById('streak');
const learnedEl = document.getElementById('learned');
const feedbackEl = document.getElementById('feedback');
const modeButtons = document.querySelectorAll('.mode-btn');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    updateStats();
    setupModeButtons();
    checkSpeechSupport();
});

// 设置模式按钮
function setupModeButtons() {
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            switchMode(mode);

            // 更新活动状态
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

// 切换游戏模式
function switchMode(mode) {
    gameState.currentMode = mode;
    gameArea.classList.remove('hidden');

    switch (mode) {
        case 'flashcard':
            startFlashcardMode();
            break;
        case 'listening':
            startListeningMode();
            break;
        case 'quiz':
            startQuizMode();
            break;
        case 'writing':
            startWritingMode();
            break;
    }
}

// ========== 闪卡模式 ==========
function startFlashcardMode() {
    gameState.currentKana = getRandomKana();
    gameArea.innerHTML = `
    <div class="flashcard" id="flashcard">
      <div class="flashcard-inner">
        <div class="flashcard-front">
          <div class="kana-display">${gameState.currentKana.hiragana}</div>
          <p style="color: rgba(255,255,255,0.7);">点击翻转查看读音</p>
        </div>
        <div class="flashcard-back">
          <div class="romaji-display">${gameState.currentKana.romaji}</div>
          <div style="font-size: 1.5rem; margin-top: 1rem;">片假名: ${gameState.currentKana.katakana}</div>
        </div>
      </div>
    </div>
    <div class="button-group">
      <button class="btn btn-primary" onclick="playSound('${gameState.currentKana.sound}')">🔊 播放发音</button>
      <button class="btn btn-secondary" onclick="nextFlashcard()">下一张 →</button>
    </div>
  `;

    // 添加翻转功能
    const flashcard = document.getElementById('flashcard');
    flashcard.addEventListener('click', () => {
        flashcard.classList.toggle('flipped');
        if (flashcard.classList.contains('flipped')) {
            gameState.learnedKana.add(gameState.currentKana.hiragana);
            updateStats();
        }
    });
}

function nextFlashcard() {
    const flashcard = document.getElementById('flashcard');
    flashcard.classList.remove('flipped');
    setTimeout(() => {
        startFlashcardMode();
    }, 300);
}

// ========== 听力模式 ==========
function startListeningMode() {
    const kanaSet = getRandomKanaSet(4);
    const correctKana = kanaSet[Math.floor(Math.random() * kanaSet.length)];
    gameState.currentKana = correctKana;

    gameArea.innerHTML = `
    <p class="prompt-text">🎧 听发音，选择正确的假名</p>
    <button class="btn btn-primary" onclick="playSound('${correctKana.sound}')">🔊 播放发音</button>
    <div class="options-grid" id="listening-options">
      ${kanaSet.map(kana => `
        <button class="option-btn" data-kana="${kana.hiragana}" onclick="checkListeningAnswer('${kana.hiragana}', '${correctKana.hiragana}')">
          ${kana.hiragana}
        </button>
      `).join('')}
    </div>
  `;

    // 自动播放一次
    setTimeout(() => playSound(correctKana.sound), 500);
}

function checkListeningAnswer(selected, correct) {
    const isCorrect = selected === correct;
    gameState.totalAttempts++;

    if (isCorrect) {
        gameState.correctAnswers++;
        gameState.score += 10;
        gameState.streak++;
        gameState.learnedKana.add(selected);
        showFeedback('太棒了！正确答案！🎉', 'success');

        // 高亮正确答案
        const buttons = document.querySelectorAll('.option-btn');
        buttons.forEach(btn => {
            if (btn.dataset.kana === correct) {
                btn.classList.add('correct');
            }
            btn.disabled = true;
        });

        // 延迟后进入下一题
        setTimeout(() => startListeningMode(), 1500);
    } else {
        gameState.streak = 0;
        showFeedback('再试一次！💪', 'error');

        // 高亮错误答案
        const buttons = document.querySelectorAll('.option-btn');
        buttons.forEach(btn => {
            if (btn.dataset.kana === selected) {
                btn.classList.add('wrong');
                setTimeout(() => btn.classList.remove('wrong'), 500);
            }
        });
    }

    updateStats();
    saveProgress();
}

// ========== 选择题模式 ==========
function startQuizMode() {
    const correctKana = getRandomKana();
    const wrongKana = getRandomKanaSet(3).filter(k => k.romaji !== correctKana.romaji);
    const options = [correctKana, ...wrongKana.slice(0, 3)].sort(() => Math.random() - 0.5);
    gameState.currentKana = correctKana;

    gameArea.innerHTML = `
    <p class="prompt-text">请选择正确的罗马音读法</p>
    <div class="question-text">${correctKana.hiragana}</div>
    <div class="options-grid" id="quiz-options">
      ${options.map(kana => `
        <button class="option-btn" onclick="checkQuizAnswer('${kana.romaji}', '${correctKana.romaji}')">
          ${kana.romaji}
        </button>
      `).join('')}
    </div>
    <div class="button-group">
      <button class="btn btn-secondary" onclick="playSound('${correctKana.sound}')">🔊 听发音</button>
    </div>
  `;
}

function checkQuizAnswer(selected, correct) {
    const isCorrect = selected === correct;
    gameState.totalAttempts++;

    if (isCorrect) {
        gameState.correctAnswers++;
        gameState.score += 10;
        gameState.streak++;
        gameState.learnedKana.add(gameState.currentKana.hiragana);
        showFeedback('完美！🌟', 'success');

        const buttons = document.querySelectorAll('#quiz-options .option-btn');
        buttons.forEach(btn => {
            if (btn.textContent.trim() === correct) {
                btn.classList.add('correct');
            }
            btn.disabled = true;
        });

        setTimeout(() => startQuizMode(), 1500);
    } else {
        gameState.streak = 0;
        showFeedback('加油！再想想！💡', 'error');

        const buttons = document.querySelectorAll('#quiz-options .option-btn');
        buttons.forEach(btn => {
            if (btn.textContent.trim() === selected) {
                btn.classList.add('wrong');
                setTimeout(() => btn.classList.remove('wrong'), 500);
            }
        });
    }

    updateStats();
    saveProgress();
}

// ========== 书写模式 ==========
function startWritingMode() {
    gameState.currentKana = getRandomKana();

    gameArea.innerHTML = `
    <p class="prompt-text">听发音，在画布上写出假名</p>
    <button class="btn btn-primary" onclick="playSound('${gameState.currentKana.sound}')">🔊 播放发音</button>
    <p style="color: var(--text-secondary); margin: 1rem 0;">提示: ${gameState.currentKana.romaji}</p>
    <canvas id="writing-canvas" class="writing-canvas" width="400" height="400"></canvas>
    <div class="button-group">
      <button class="btn btn-secondary" onclick="clearCanvas()">🗑️ 清除</button>
      <button class="btn btn-primary" onclick="showWritingAnswer()">✅ 查看答案</button>
      <button class="btn btn-primary" onclick="nextWritingQuestion()">下一题 →</button>
    </div>
  `;

    setupCanvas();
    // 自动播放发音
    setTimeout(() => playSound(gameState.currentKana.sound), 500);
}

function setupCanvas() {
    const canvas = document.getElementById('writing-canvas');
    const ctx = canvas.getContext('2d');
    let isDrawing = false;

    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        ctx.beginPath();
        ctx.moveTo(e.offsetX, e.offsetY);
    });

    canvas.addEventListener('mousemove', (e) => {
        if (isDrawing) {
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
        }
    });

    canvas.addEventListener('mouseup', () => {
        isDrawing = false;
    });

    canvas.addEventListener('mouseout', () => {
        isDrawing = false;
    });

    // 触摸支持
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isDrawing = true;
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        ctx.beginPath();
        ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
    });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (isDrawing) {
            const touch = e.touches[0];
            const rect = canvas.getBoundingClientRect();
            ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
            ctx.stroke();
        }
    });

    canvas.addEventListener('touchend', () => {
        isDrawing = false;
    });
}

function clearCanvas() {
    const canvas = document.getElementById('writing-canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function showWritingAnswer() {
    const canvas = document.getElementById('writing-canvas');
    const ctx = canvas.getContext('2d');

    // 显示答案
    ctx.font = 'bold 200px "Noto Sans JP"';
    ctx.fillStyle = 'rgba(102, 126, 234, 0.3)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(gameState.currentKana.hiragana, canvas.width / 2, canvas.height / 2);

    showFeedback(`答案是: ${gameState.currentKana.hiragana} (${gameState.currentKana.romaji})`, 'success');
    gameState.learnedKana.add(gameState.currentKana.hiragana);
    updateStats();
}

function nextWritingQuestion() {
    gameState.score += 5;
    updateStats();
    saveProgress();
    startWritingMode();
}

// ========== 工具函数 ==========

// 播放语音
function playSound(text) {
    if (!gameState.speechSynth) {
        showFeedback('您的浏览器不支持语音合成', 'error');
        return;
    }

    // 取消当前语音
    gameState.speechSynth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.8; // 稍慢一点
    utterance.pitch = 1.0;

    gameState.speechSynth.speak(utterance);
}

// 检查语音支持
function checkSpeechSupport() {
    if (!window.speechSynthesis) {
        console.warn('浏览器不支持语音合成API');
    }
}

// 显示反馈消息
function showFeedback(message, type) {
    feedbackEl.textContent = message;
    feedbackEl.className = `feedback ${type}`;
    feedbackEl.classList.add('show');

    setTimeout(() => {
        feedbackEl.classList.remove('show');
    }, 2000);
}

// 更新统计数据
function updateStats() {
    totalScoreEl.textContent = gameState.score;
    streakEl.textContent = gameState.streak;
    learnedEl.textContent = gameState.learnedKana.size;

    const accuracy = gameState.totalAttempts > 0
        ? Math.round((gameState.correctAnswers / gameState.totalAttempts) * 100)
        : 0;
    accuracyEl.textContent = `${accuracy}%`;
}

// 保存进度
function saveProgress() {
    const progress = {
        score: gameState.score,
        correctAnswers: gameState.correctAnswers,
        totalAttempts: gameState.totalAttempts,
        learnedKana: Array.from(gameState.learnedKana)
    };
    localStorage.setItem('hiraganaGameProgress', JSON.stringify(progress));
}

// 加载进度
function loadProgress() {
    const saved = localStorage.getItem('hiraganaGameProgress');
    if (saved) {
        const progress = JSON.parse(saved);
        gameState.score = progress.score || 0;
        gameState.correctAnswers = progress.correctAnswers || 0;
        gameState.totalAttempts = progress.totalAttempts || 0;
        gameState.learnedKana = new Set(progress.learnedKana || []);
    }
}
