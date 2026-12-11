let lineWords = [];              
let lineActive = false;
let lineStartEl = null;
let linePath = [];              
let lineSvg = null;
let linePolyline = null;
let currentCategories = [];     
let lineAnimId = null;
let lineClockId = null;
let linePoints = []; 
let freePoints = [];
let lineMouseX = 0;
let lineMouseY = 0;
let lineDone = false;


function getRandomWordObj() {
    let cat = LINE_CATEGORIES[Math.floor(Math.random() * LINE_CATEGORIES.length)];
    let word = cat.words[Math.floor(Math.random() * cat.words.length)];
    return { word: word, category: cat.type };
}

function chooseWordsForLine() {
    let right_words = [];

    if (currentSub === '1') {
        let cat = currentCategories[0];
        let count = 4 + Math.floor(Math.random() * 5);
        for (let i = 0; i < count; i++) {
            let w = cat.words[Math.floor(Math.random() * cat.words.length)];
            right_words.push({ word: w, category: cat.type });
        }
    } else if (currentSub === '2') {
        for (let i = 0; i < currentCategories.length; i++) {
            let cat = currentCategories[i];
            let count = 3 + Math.floor(Math.random() * 4);
            for (let j = 0; j < count; j++) {
                let w = cat.words[Math.floor(Math.random() * cat.words.length)];
                right_words.push({ word: w, category: cat.type });
            }
        }
    } else if (currentSub === '3') {
        for (let i = 0; i < currentCategories.length; i++) {
            let cat = currentCategories[i];
            let count = 2 + Math.floor(Math.random() * 3);
            for (let j = 0; j < count; j++) {
                let w = cat.words[Math.floor(Math.random() * cat.words.length)];
                right_words.push({ word: w, category: cat.type });
            }
        }
    }

    let all_words = [];
    for (let i = 0; i < right_words.length; i++) {
        all_words.push(right_words[i]);
    }
    while (all_words.length < LINE_WORD_COUNT) {
        all_words.push(getRandomWordObj());
    }

    return all_words.sort(() => Math.random() - 0.5);  
}

function placeLineWords() {
    field.innerHTML = '';
    lineWords = [];
    linePoints = [];

    let words = chooseWordsForLine();
    let fieldW = field.clientWidth;
    let fieldH = field.clientHeight;
    let placedRects = [];

    for (let i = 0; i < words.length; i++) {
        let item = words[i];
        let el = document.createElement('div');
        el.className = 'line_word';
        el.dataset.category = item.category;
        el.textContent = item.word;
        el.style.position = 'absolute';
        field.appendChild(el);

        let w = el.offsetWidth;
        let h = el.offsetHeight;
        let x, y, overlap, attempts;

        attempts = 0;
        do {
            overlap = false;
            x = 20 + Math.random() * (fieldW - w - 40);
            y = 20 + Math.random() * (fieldH - h - 40);

            for (let r = 0; r < placedRects.length; r++) {
                let rect = placedRects[r];
                if (x < rect.right + 10 && x + w > rect.left - 10 &&
                    y < rect.bottom + 10 && y + h > rect.top - 10) {
                    overlap = true;
                    break;
                }
            }
            attempts++;
        } while (overlap && attempts < 50);

        el.style.left = x + 'px';
        el.style.top = y + 'px';
        placedRects.push({ left: x, right: x + w, top: y, bottom: y + h });

        lineWords.push({ el: el, category: item.category, connected: false });
    }

    lineSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    lineSvg.classList.add('line_svg');
    lineSvg.setAttribute('width', '100%');
    lineSvg.setAttribute('height', '100%');
    field.appendChild(lineSvg);

    linePolyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    linePolyline.setAttribute('fill', 'none');
    linePolyline.setAttribute('stroke', 'var(--blue)');
    linePolyline.setAttribute('stroke-width', '4');
    linePolyline.setAttribute('stroke-linecap', 'round');
    linePolyline.setAttribute('stroke-linejoin', 'round');
    lineSvg.appendChild(linePolyline);
}

function getWordCenter(wordEl) {
    let r = wordEl.getBoundingClientRect();
    let f = field.getBoundingClientRect();
    return {
        x: r.left - f.left + r.width / 2,
        y: r.top - f.top + r.height / 2
    };
}

function updatePolyline() {
    if (freePoints.length === 0) {
        linePolyline.setAttribute('points', '');
        return;
    }
    const pts = freePoints.map(p => p.x + ',' + p.y);
    linePolyline.setAttribute('points', pts.join(' '));
}

function startLine(e) {
    if (lineDone) return;

    let target = e.target.closest('.line_word');
    if (!target) return;
    if (target.classList.contains('line_used')) return;

    lineActive = true;
    lineStartEl = target;
    linePath = [];
    freePoints = [];

    addToPath(target);

    let f = field.getBoundingClientRect();
    let c = getWordCenter(target);
    freePoints.push({ x: c.x, y: c.y });

    lineMouseX = e.clientX - f.left;
    lineMouseY = e.clientY - f.top;
    freePoints.push({ x: lineMouseX, y: lineMouseY });

    linePolyline.setAttribute('stroke', 'var(--blue)');
    linePolyline.style.opacity = '1';
    updatePolyline();
}

function addToPath(wordEl) {
    if (linePath.indexOf(wordEl) !== -1) return;
    if (wordEl.classList.contains('line_used')) return;
    linePath.push(wordEl);
    wordEl.classList.add('line_picked');
}

function failLine() {
    linePolyline.setAttribute('stroke', 'var(--red)');
    const pathCopy = [...linePath];
    linePath = [];
    setTimeout(() => {
        pathCopy.forEach(w => w.classList.remove('line_picked'));
        linePolyline.setAttribute('points', '');
        linePolyline.setAttribute('stroke', 'var(--blue)');
    }, 400);
}

function moveMouse(e) {
    if (!lineActive) return;
    let f = field.getBoundingClientRect();
    lineMouseX = e.clientX - f.left;
    lineMouseY = e.clientY - f.top;

    freePoints.push({ x: lineMouseX, y: lineMouseY });

    let target = e.target.closest('.line_word');
    if (target && linePath.indexOf(target) === -1 && !target.classList.contains('line_used')) {
        addToPath(target);
    }

    updatePolyline();
}

function checkLineVictory() {
    for (let w of lineWords) {
        for (let c of currentCategories) {
            if (w.category === c.type && w.connected === false) {
                return false;
            }
        }
    }
    endLineGame();
    return true;
}

function finishLine() {
    if (!lineActive) return;
    lineActive = false;


    let firstCat = linePath[0].dataset.category;

    let allSame = true;
    for (let i = 0; i < linePath.length; i++) {
        if (linePath[i].dataset.category !== firstCat) {
            allSame = false;
            break;
        }
    }

    let isGoal = false;
    for (let i = 0; i < currentCategories.length; i++) {
        if (currentCategories[i].type === firstCat) {
            isGoal = true;
            break;
        }
    }

    if (allSame && isGoal) {
        let totalInField = 0;
        for (let i = 0; i < lineWords.length; i++) {
            if (lineWords[i].category === firstCat) totalInField++;
        }

        if (linePath.length === totalInField) {
            for (let i = 0; i < linePath.length; i++) {
                let w = linePath[i];
                w.classList.remove('line_picked');
                w.classList.add('line_used');

                for (let j = 0; j < lineWords.length; j++) {
                    if (lineWords[j].el === w) {
                        lineWords[j].connected = true;
                        break;
                    }
                }
            }

            linePolyline.setAttribute('points', '');
            linePath = [];

            checkLineVictory();
        } else {
            failLine();
        }
    } else {
        failLine();
    }
}

function endLineGame() {
    stopTimer();
    lineDone = true;

    let game_block = document.getElementById('game_block');
    if (!game_block) return;

    let old = document.getElementById('win_popup');
    if (old) old.remove();

    let popup = document.createElement('div');
    popup.id = 'win_popup';
    popup.innerHTML =
        '<p class="win_title">Все цепочки собраны!</p>' +
        '<p>Отлично!</p>';
    const elapsed = Math.round((Date.now() - roundStart) / 1000);
    saveResult(currentLevel, currentSub, elapsed);
    popup.appendChild(topTable(currentLevel, currentSub));
    game_block.appendChild(popup);

    if (lineAnimId) cancelAnimationFrame(lineAnimId);
    if (lineClockId) clearInterval(lineClockId);
    lineAnimId = null;
    lineClockId = null;
    lineActive = false;
    lineWords = [];
    linePath = [];
    currentCategories = [];

    if (field) {
        field.removeEventListener('mousedown', startLine);
        field.removeEventListener('mousemove', moveMouse);
    }
    document.removeEventListener('mouseup', finishLine);
    winTimeout = setTimeout(() => {
        popup.remove();
        Return();
    }, 8000);
}

function stopLevel5() {
    lineActive = false;
    lineStartEl = null;
    linePath = [];
    freePoints = [];
    lineWords = [];
    currentCategories = [];

    if (lineAnimId) {
        cancelAnimationFrame(lineAnimId);
        lineAnimId = null;
    }
    if (lineClockId) {
        clearInterval(lineClockId);
        lineClockId = null;
    }

    if (field) {
        field.removeEventListener('mousedown', startLine);
        field.removeEventListener('mousemove', moveMouse);
    }
    document.removeEventListener('mouseup', finishLine);
}

function addRule(){
    let rule_item = document.getElementById('rule_item');
    for(let i =0; i < currentCategories.length; i++)
    {
        rule_item.innerHTML = rule_item.innerHTML + currentCategories[i].label + ' ';
    }
}
function playLevel5() {

    field.classList.add('line_field');
    currentCategories = [...LINE_CATEGORIES].sort(() => Math.random() - 0.5).slice(0, Number(currentSub));
    addRule();
    placeLineWords();

    lineSvg.style.position = 'absolute';
    lineSvg.style.top = '0';
    lineSvg.style.left = '0';
    lineSvg.style.pointerEvents = 'none';
    lineSvg.style.zIndex = '1';

    field.addEventListener('mousedown', startLine);
    field.addEventListener('mousemove', moveMouse);
    document.addEventListener('mouseup', finishLine);

    lineDone = false;
}