// ======== Состояние игры ========
let box_cnt = 3;
let draggedCard = null;
let currentCard = null;
let currentLevel = null;
let currentSub = null;
let timerInterval = null;
let roundStart = null;
let winTimeout = null;
let openLevelEl = null;



function loadUsers() {
    const data = JSON.parse(localStorage.getItem('users') || '[]');
    return Array.isArray(data) ? data : [];
}

function saveUsers(list) {
    localStorage.setItem('users', JSON.stringify(list));
}

function getBestTime(level, sub) {
    const u = loadUsers().find(x => x.login === currentUser);
    if (!u) return null;
    let best = null;
    for (const r of u.stats) {
        if (String(r.level) === String(level) && String(r.sub) === String(sub)) {
            if (best === null || r.time < best) best = r.time;
        }
    }
    return best;
}

function saveResult(level, sub, time) {
    const users = loadUsers();
    const u = users.find(x => x.login === currentUser);
    if (!u) return;
    u.stats.push({ level: level, sub: sub, time: time });
    saveUsers(users);
}


// ======== Вход в игру ========
const currentUser = localStorage.getItem('currentUser');
if (!currentUser) {
    window.location.href = 'auth.html';
} 

document.getElementById('hello').textContent = 'Привет, ' + currentUser;

// ======== Статистика ========
function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return m + ':' + s;
}

// ======== Помощники раунда ========
function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function clearRound() {
    stopTimer();
    if (winTimeout) {
        clearTimeout(winTimeout); // окошко победы не «догонит» новый раунд
        winTimeout = null;
    }
}

function shuffleLetters(word) {
    if (word.length < 2) return word;

    let result = word;
    while (result === word) {
        const letters = [...word];
        for (let i = letters.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [letters[i], letters[j]] = [letters[j], letters[i]];
        }
        result = letters.join('');
    }
    return result;
}

function setDrift(card) {
    card.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    card.style.setProperty('--dy', (Math.random() * 60 - 30) + 'px');
    card.style.setProperty('--rot', (Math.random() * 30 - 15) + 'deg');
    card.style.setProperty('--dur', (3 + Math.random() * 4) + 's');
    card.classList.add('drift');
}

function unpickCurrent() {
    if (currentCard) {
        currentCard.classList.remove('card_pick');
        currentCard = null;
    }
}

// ======== Игровые элементы ========
function renderBoxes() {
    const boxes = document.getElementById('boxes');
    const shuffled = [...COLORS].sort(() => Math.random() - 0.5);

    for (let i = 0; i < box_cnt; i++) {
        const c = shuffled[i];
        const box = document.createElement('div');
        box.className = 'box';
        box.dataset.color = c;
        box.style.backgroundColor = SOFT_COLORS[c];

        const title = document.createElement('span');
        title.className = 'box_title';
        title.textContent = COLOR_NAMES[c];

        box.appendChild(title);

        box.addEventListener('dragover', e => e.preventDefault());
        box.addEventListener('drop', e => {
            e.preventDefault();
            if (draggedCard) {
                draggedCard.classList.remove('drift');
                box.appendChild(draggedCard);
                draggedCard = null;
            }
        });

        boxes.appendChild(box);
    }

    boxes.addEventListener('click', e => e.stopPropagation());
}

function createCard(item, levelNum, subNum) {
    const card = document.createElement('div');
    card.className = 'card';

    card.textContent = (levelNum === '3') ? shuffleLetters(item.word) : item.word;
    card.style.color = 'var(--' + item.font + ')';
    card.style.backgroundColor = 'var(--' + item.bg + ')';

    if (subNum === '1') {
        card.dataset.answer = (levelNum === '1') ? item.wordColor : item.assoc;
    } else if (subNum === '2') {
        card.dataset.answer = item.font;
    } else {
        card.dataset.answer = item.bg;
    }

    return card;
}

// ======== Тач-перетаскивание (мобильные устройства) ========
let touchDrag = null;

function enableTouchDrag(card) {
    let startX = 0;
    let startY = 0;

    card.addEventListener('touchstart', function (e) {
        if (touchDrag) return; // уже что-то тащим
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        touchDrag = { card: card, moved: false };
    }, { passive: true });

    card.addEventListener('touchmove', function (e) {
        if (!touchDrag || touchDrag.card !== card) return;
        const t = e.touches[0];

        if (!touchDrag.moved) {
            // сдвиг меньше 10px — считаем тапом, не мешаем
            if (Math.abs(t.clientX - startX) < 10 && Math.abs(t.clientY - startY) < 10) return;
            touchDrag.moved = true;
            card.classList.remove('drift', 'card_right', 'card_wrong');
            card.style.position = 'fixed';
            card.style.pointerEvents = 'none'; // чтобы палец «видел» то, что под карточкой
        }

        e.preventDefault(); // страница не скроллится, пока тянем карточку
        card.style.left = (t.clientX - card.offsetWidth / 2) + 'px';
        card.style.top = (t.clientY - card.offsetHeight / 2) + 'px';
    }, { passive: false });

    card.addEventListener('touchend', function (e) {
        if (!touchDrag || touchDrag.card !== card) return;

        if (touchDrag.moved) {
            const last = e.changedTouches[0];
            const target = document.elementFromPoint(last.clientX, last.clientY);
            const box = target ? target.closest('.box') : null;

            // снимаем полётные стили
            card.style.position = '';
            card.style.left = '';
            card.style.top = '';
            card.style.pointerEvents = '';
            card.classList.remove('dragging');

            if (box) {
                box.appendChild(card);
            } else {
                // отпустила не над ящиком — карточка возвращается на поле
                const f = document.getElementById('field');
                f.appendChild(card);
                if (card.dataset.drift) setDrift(card);
            }
        } else {
            card.classList.remove('dragging');
        }

        touchDrag = null;
    });
}


function attachDrag(card, field) {
    card.draggable = true;

    enableTouchDrag(card);

    card.addEventListener('dragstart', function () {
        draggedCard = card;
        card.classList.remove('card_right', 'card_wrong', 'drift');
        card.classList.add('dragging');
    });

    card.addEventListener('dragend', function () {
        draggedCard = null;
        card.classList.remove('dragging');
    });

    // клик возвращает карточку с ящика на поле
    card.addEventListener('click', function (e) {
        e.stopPropagation();
        card.classList.remove('card_right', 'card_wrong');
        if (card.parentElement !== field) {
            field.appendChild(card);
            if (card.dataset.drift) setDrift(card);
        }
    });
}

function playLevel1(selected, field, subNum) {
    for (const item of selected) {
        const card = createCard(item, '1', subNum);
        attachDrag(card, field);
        field.appendChild(card);
    }
}

function playLevel2(selected, field, subNum) {
    for (const item of selected) {
        const card = createCard(item, '2', subNum);
        attachDrag(card, field);
        card.dataset.drift = 'yes';
        setDrift(card);
        field.appendChild(card);
    }
}

function playLevel3(selected, field, subNum) {
    for (const item of selected) {
        const card = createCard(item, '3', subNum);

        card.addEventListener('click', function (e) {
            e.stopPropagation();

            // карточка из ящика возвращается на поле
            if (card.parentElement !== field) {
                field.appendChild(card);
                card.classList.remove('card_pick');
                return;
            }

            // уже решена: выбираем для раскладки по ящикам
            if (card.dataset.solved) {
                if (currentCard === card) return;
                unpickCurrent();
                currentCard = card;
                card.classList.add('card_pick');
                return;
            }

            unpickCurrent();

            const input = prompt('Расшифруй анаграмму: ' + card.textContent);
            if (input === null) return;

            if (input.trim().toUpperCase() === item.word.toUpperCase()) {
                card.dataset.solved = 'yes';
                card.textContent = item.word;
                card.classList.remove('card_wrong');
                card.classList.add('card_pick');
                currentCard = card;
            } else {
                card.classList.add('card_wrong');
                setTimeout(() => card.classList.remove('card_wrong'), 600);
            }
        });

        field.appendChild(card);
    }

    field.addEventListener('click', unpickCurrent);

    document.querySelectorAll('#boxes .box').forEach(function (box) {
        box.addEventListener('click', function (e) {
            e.stopPropagation();
            if (!currentCard) return;
            currentCard.classList.remove('card_pick');
            box.appendChild(currentCard);
            currentCard = null;
        });
    });
}

function topTable(level, subLevel) {
    const results = [];
    for (const u of loadUsers()) {
        let best = null;
        for (const r of u.stats) {
            if (String(r.level) === String(level) && String(r.sub) === String(subLevel)) {
                if (best === null || r.time < best) best = r.time;
            }
        }
        if (best !== null) results.push({ user: u.login, time: best });
    }
    results.sort(function (a, b) { return a.time - b.time; });

    const table = document.createElement('table');
    table.className = 'result_top';

    const head = document.createElement('tr');
    head.innerHTML = '<th>Пользователь</th><th>Время</th>';
    table.appendChild(head);

    const top = results.slice(0, 5);
    for (const r of top) {
        const tr = document.createElement('tr');
        if (r.user === currentUser) tr.classList.add('top_me');

        const tdU = document.createElement('td');
        tdU.textContent = r.user;
        const tdT = document.createElement('td');
        tdT.textContent = formatTime(r.time);

        tr.appendChild(tdU);
        tr.appendChild(tdT);
        table.appendChild(tr);
    }
    return table;
}



function checkAnswers() {
    const fieldCards = document.querySelectorAll('#field .card');
    const boxList = document.querySelectorAll('#boxes .box');
    const boxColors = [...boxList].map(b => b.dataset.color);

    let right = 0;
    let wrong = 0;
    let unplaced = 0; 

    for (const c of document.querySelectorAll('.card')) {
        c.classList.remove('card_right', 'card_wrong');
    }

    for (const box of boxList) {
        for (const card of box.querySelectorAll('.card')) {
            if (card.dataset.answer === box.dataset.color) {
                right++;
                card.classList.add('card_right');
            } else {
                wrong++;
                card.classList.add('card_wrong');
            }
        }
    }

    for (const card of fieldCards) {
        if (boxColors.includes(card.dataset.answer)) unplaced++;
    }

    const resultEl = document.getElementById('result');
    resultEl.innerHTML =
        '<p class="result_text">' +
        '<span class="res_ok">Верно: ' + right + '</span> | ' +
        '<span class="res_err">Ошибок: ' + wrong + '</span> | ' +
        '<span class="res_left">Не разложено: ' + unplaced + '</span>' +
        '</p>';

    if (unplaced === 0 && wrong === 0 && roundStart !== null) {
        stopTimer();

        const elapsed = Math.round((Date.now() - roundStart) / 1000);
        saveResult(currentLevel, currentSub, elapsed);
        const best = getBestTime(currentLevel, currentSub);
        roundStart = null;

        const game_block = document.getElementById('game_block');
        const popup = document.createElement('div');
        popup.id = 'win_popup';
        popup.innerHTML =
            '<p class="win_title">Все карточки на месте!</p>' +
            '<p>Ваше время: ' + formatTime(elapsed) + '</p>' +
            '<p>Ваше лучшее время: ' + formatTime(best) + '</p>';
        popup.appendChild(topTable(currentLevel, currentSub));

        game_block.appendChild(popup);
        
        winTimeout = setTimeout(() => {
            popup.remove();
            Return();
        }, 5000);

        return;
    }
}


function startLevel(levelNum, subNum) {
    clearRound();
    currentLevel = Number(levelNum);
    currentSub = subNum;

    const game_block = document.getElementById('game_block');
    game_block.innerHTML = ''; // одним махом убираем меню, поле, окошко — всё

    const sub = RULES[levelNum].sublevels[subNum];

    const status_bar = document.createElement('div');
    status_bar.id = 'status_bar';

    const name_item = document.createElement('div');
    name_item.className = 'status_item';
    name_item.textContent = RULES[levelNum].name + ' — ' + sub.sub_l_name;

    const rule_item = document.createElement('div');
    rule_item.className = 'status_item';
    rule_item.textContent = sub.rule;

    const timer_item = document.createElement('div');
    timer_item.className = 'status_item';
    timer_item.innerHTML = '<span class="timer_num">00</span><span class="timer_colon">:</span>' +
        '<span class="timer_num">00</span>';

    status_bar.appendChild(name_item);
    status_bar.appendChild(rule_item);
    status_bar.appendChild(timer_item);
    game_block.appendChild(status_bar);

    const nums = timer_item.querySelectorAll('.timer_num');
    roundStart = Date.now();
    const start = roundStart;
    timerInterval = setInterval(() => {
        const total = Math.round((Date.now() - start) / 1000);
        nums[0].textContent = String(Math.floor(total / 60)).padStart(2, '0');
        nums[1].textContent = String(total % 60).padStart(2, '0');
    }, 1000);

    const field = document.createElement('div');
    field.id = 'field';
    field.addEventListener('dragover', e => e.preventDefault());
    field.addEventListener('drop', e => {
        e.preventDefault();
        if (draggedCard) {
            field.appendChild(draggedCard);
            if (draggedCard.dataset.drift) setDrift(draggedCard);
            draggedCard = null;
        }
    });
    field.addEventListener('click', e => e.stopPropagation());

    const boxes = document.createElement('div');
    boxes.id = 'boxes';

    game_block.appendChild(field);
    game_block.appendChild(boxes);

    const source = (levelNum === '1') ? CARDS : CARDS_ASSOC;
    const selected = [...source].sort(() => Math.random() - 0.5).slice(0, 12);

    renderBoxes();
    if (levelNum === '1') playLevel1(selected, field, subNum);
    else if (levelNum === '2') playLevel2(selected, field, subNum);
    else playLevel3(selected, field, subNum);

    const controls = document.createElement('div');
    controls.id = 'controls';

    const check_btn = document.createElement('button');
    check_btn.id = 'check_btn';
    check_btn.className = 'button';
    check_btn.textContent = 'Проверить';
    check_btn.addEventListener('click', checkAnswers);
    controls.appendChild(check_btn);

    const return_btn = document.createElement('button');
    return_btn.id = 'return_btn';
    return_btn.className = 'button';
    return_btn.textContent = 'Назад';
    return_btn.addEventListener('click', Return);
    controls.appendChild(return_btn);

    const result = document.createElement('div');
    result.id = 'result';

    game_block.appendChild(controls);
    game_block.appendChild(result);
}

function Return() {
    clearRound();
    currentLevel = null;
    currentSub = null;
    roundStart = null;
    showLevelMenu(openLevelEl);
}

// ======== Меню уровней ========
function createSublevels(game_block, level) {
    const sublevels = document.createElement('div');
    sublevels.id = 'sublevels';

    const levelRules = RULES[level.dataset.level].sublevels;
    for (const [subNum, sub] of Object.entries(levelRules)) {
        const sublevel_item = document.createElement('div');
        sublevel_item.className = 'sublevel_item';

        const sublevel_name = document.createElement('p');
        sublevel_name.textContent = sub.sub_l_name;

        const sublevel_rule = document.createElement('p');
        sublevel_rule.textContent = sub.rule;

        const best = getBestTime(level.dataset.level, subNum);
        const sublevel_static = document.createElement('p');
        sublevel_static.textContent = (best !== null)
            ? 'Лучшее время: ' + formatTime(best)
            : 'Еще не играли';

        sublevel_item.appendChild(sublevel_name);
        sublevel_item.appendChild(sublevel_rule);
        sublevel_item.appendChild(sublevel_static);

        sublevel_item.addEventListener('click', (e) => {
            e.stopPropagation();
            startLevel(level.dataset.level, subNum);
        });

        sublevels.appendChild(sublevel_item);
    }
    game_block.appendChild(sublevels);
}

function showLevelMenu(level) {
    const game_block = document.getElementById('game_block');
    game_block.innerHTML = '';

    const status_bar = document.createElement('div');
    status_bar.id = 'status_bar';

    const status_item = document.createElement('div');
    status_item.className = 'status_item';
    status_item.textContent = RULES[level.dataset.level].name;

    const status_item_rule = document.createElement('div');
    status_item_rule.className = 'status_item';
    status_item_rule.textContent = RULES[level.dataset.level].text;

    status_bar.appendChild(status_item);
    status_bar.appendChild(status_item_rule);
    game_block.appendChild(status_bar);

    createSublevels(game_block, level);
}

function startGame() {
    for (const level of document.getElementsByClassName('level')) {
        level.addEventListener('click', () => {
            if (level.querySelector('#game_block')) return;
            if (currentLevel !== null) return;

            document.querySelectorAll('#game_block').forEach(b => b.remove());
            openLevelEl = level;

            const game_block = document.createElement('div');
            game_block.id = 'game_block';
            game_block.addEventListener('click', e => e.stopPropagation());
            level.append(game_block);

            showLevelMenu(level);
            game_block.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    }
}

startGame();
