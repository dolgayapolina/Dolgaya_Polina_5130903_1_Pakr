function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return m + ':' + s;
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function clearRound() {
    stopTimer();
    if (winTimeout) {
        clearTimeout(winTimeout); 
        winTimeout = null;
    }
}