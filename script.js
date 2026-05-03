console.clear();

// ─── Build one flip card unit ───────────────────────────────────────────────
function FlipCard(isSmall) {
    var self = this;
    self.currentValue = '00';

    // Outer wrapper
    var el = document.createElement('div');
    el.className = 'unit' + (isSmall ? ' small' : '');

    // Helper: create a .num span with given text
    function num(text) {
        var s = document.createElement('span');
        s.className = 'num';
        s.textContent = text;
        return s;
    }

    // Static top half (always shows current value)
    var topHalf = document.createElement('div'); topHalf.className = 'top-half';
    var topNum = num('00');
    topHalf.appendChild(topNum);

    // Static bottom half (always shows current value)
    var botHalf = document.createElement('div'); botHalf.className = 'bottom-half';
    var botNum = num('00');
    botHalf.appendChild(botNum);

    // Animated top panel (shows OLD value, flips away)
    var flipTop = document.createElement('div'); flipTop.className = 'flip-top';
    var flipTopNum = num('00');
    flipTop.appendChild(flipTopNum);

    // Animated bottom panel (shows NEW value, flips in)
    var flipBot = document.createElement('div'); flipBot.className = 'flip-bottom';
    var flipBotNum = num('00');
    flipBot.appendChild(flipBotNum);

    el.appendChild(topHalf);
    el.appendChild(botHalf);
    el.appendChild(flipTop);
    el.appendChild(flipBot);

    this.el = el;

    this.update = function (val) {
        val = ('0' + val).slice(-2);
        if (val === self.currentValue) return;

        var old = self.currentValue;
        self.currentValue = val;

        // flip-top shows OLD (flips away), flip-bottom shows NEW (flips in after delay)
        flipTopNum.textContent = old;
        flipBotNum.textContent = val;

        // Static top: update to NEW now — flip-top panel hides it until it rotates away
        topNum.textContent = val;

        // Static bottom: keep OLD for now — flip-bottom (invisible at 90°) will
        // cover it when it arrives; update to NEW after the 0.25s delay
        botNum.textContent = old;
        setTimeout(function () { botNum.textContent = val; }, 250);

        // Restart animation
        el.classList.remove('flipping');
        void el.offsetWidth;
        el.classList.add('flipping');
    };
}

// ─── Build the clock ────────────────────────────────────────────────────────
var clock = document.createElement('div');
clock.className = 'clock-container';

var hCard = new FlipCard();
var mCard = new FlipCard();
var sCard = new FlipCard();
var msCard = new FlipCard(true); // Small card for MS

clock.appendChild(hCard.el);
clock.appendChild(document.createElement('span')).className = 'separator';
clock.lastChild.textContent = ':';
clock.appendChild(mCard.el);
clock.appendChild(document.createElement('span')).className = 'separator';
clock.lastChild.textContent = ':';
clock.appendChild(sCard.el);
clock.appendChild(msCard.el);
document.body.appendChild(clock);

// ─── Stopwatch state ────────────────────────────────────────────────────────
var paused = true;
var elapsed = 0;
var startTime = 0;
var raf = null;

function toTime(ms) {
    return {
        h: Math.floor(ms / 3600000),
        m: Math.floor((ms % 3600000) / 60000),
        s: Math.floor((ms % 60000) / 1000),
        ms: Math.floor((ms % 1000) / 10) // Show two digits (0-99)
    };
}

function tick() {
    if (paused) return;
    raf = requestAnimationFrame(tick);
    var t = toTime(elapsed + (Date.now() - startTime));
    hCard.update(t.h);
    mCard.update(t.m);
    sCard.update(t.s);
    msCard.update(t.ms);
}

// ─── Controls & State Management ──────────────────────────────────────────
var startBtn = document.getElementById('startBtn');
var pauseBtn = document.getElementById('pauseBtn');
var resumeBtn = document.getElementById('resumeBtn');
var resetBtn = document.getElementById('resetBtn');

function updateButtonVisibility() {
    if (elapsed === 0 && paused) {
        // Initial state: only start
        startBtn.style.display = 'flex';
        pauseBtn.style.display = 'none';
        resumeBtn.style.display = 'none';
        resetBtn.style.display = 'none';
    } else if (!paused) {
        // Running: only pause
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'flex';
        resumeBtn.style.display = 'none';
        resetBtn.style.display = 'none';
    } else {
        // Paused: show resume and reset
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'none';
        resumeBtn.style.display = 'flex';
        resetBtn.style.display = 'flex';
    }
}

function startClock() {
    if (paused) {
        paused = false;
        startTime = Date.now();
        tick();
        updateButtonVisibility();
    }
}

function pauseClock() {
    if (!paused) {
        paused = true;
        elapsed += Date.now() - startTime;
        cancelAnimationFrame(raf);
        updateButtonVisibility();
    }
}

function resetClock() {
    paused = true;
    elapsed = 0;
    cancelAnimationFrame(raf);
    hCard.update(0);
    mCard.update(0);
    sCard.update(0);
    msCard.update(0);
    updateButtonVisibility();
}

startBtn.addEventListener('click', startClock);
pauseBtn.addEventListener('click', pauseClock);
resumeBtn.addEventListener('click', startClock); // Resume is just start
resetBtn.addEventListener('click', resetClock);

document.getElementById('fullscreenBtn').addEventListener('click', function () {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error(`Error attempting to enable full-screen mode: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
});

// Init display
hCard.update(0); mCard.update(0); sCard.update(0); msCard.update(0);
updateButtonVisibility();
