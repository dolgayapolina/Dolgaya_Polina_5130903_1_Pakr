let draggedCard = null;
let currentCard = null;
let currentLevel = null;
let currentSub = null;
let timerInterval = null;
let roundStart = null;
let winTimeout = null;
let openLevelEl = null;
let touchDrag = null;
let currentRule = null;
let currentLetter = null;
let teacherMode = false;

let field = null;
let idInput = null;

const teacherCheck = document.getElementById('teacher_check');
if (teacherCheck) {
    teacherCheck.addEventListener('change', function () {
        teacherMode = teacherCheck.checked;
    });
}



function renderBoxes() {
    const boxes = document.getElementById('boxes');
    if (currentLevel === '1' && currentSub === '4')
    {
        const box = document.createElement('div');
        box.className = 'box';
        box.style.backgroundColor = SOFT_COLORS['grey'];
        box.style.width = '50%';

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
    else if (currentLevel === '2' && currentSub === '4')
    {
        for (let i = 0; i < 2; i++) {
            const box = document.createElement('div');
            box.className = 'box';
            box.style.backgroundColor = SOFT_COLORS['grey'];
            box.style.width = '40%';
            const title = document.createElement('span');
            title.className = 'box_title';
            if (currentRule.type === 5)
            {
                title.textContent = currentRule.box[i].name + ' ' + currentLetter;
            }
            else 
            {
                title.textContent = currentRule.box[i].name;
            }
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
    }
    else 
    {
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
    }
    boxes.addEventListener('click', e => e.stopPropagation());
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

let card_id = 1;
function createCard(item) {
    const card = document.createElement('div');
    card.className = 'card';

    if(currentLevel === '3') {
        card.textContent = String(card_id) + ' ' + shuffleLetters(item.word);
        card.dataset.id = String(card_id);
        card.dataset.word = item.word;
        card_id ++;
    }
    else {
        card.textContent =  item.word;
    }
    card.style.color = 'var(--' + item.font + ')';
    card.style.backgroundColor = 'var(--' + item.bg + ')';

    if (currentSub === '1') 
    {
        
        card.dataset.answer = (currentLevel === '1') ? item.wordColor : item.assoc;
    } 
    else if (currentSub === '2') 
    {
        card.dataset.answer = item.font;
    } 
    else if (currentSub === '4' && currentLevel === '1') 
    {
        card.dataset.wordColor = item.wordColor;
        card.dataset.font = item.font;
        card.dataset.bg = item.bg;
    }
    else if (currentSub === '4' && currentLevel === '2') 
    {
        card.dataset.wordColor = item.wordColor;
        const randomBg = COLORS[Math.floor(Math.random() * COLORS.length)];
        card.style.backgroundColor = 'var(--' + randomBg + ')';
        card.style.color = 'var(--cream)';
    }
    else 
    {
        card.dataset.answer = item.bg;
    }

    return card;
}

function enableTouchDrag(card) {
    let startX = 0;
    let startY = 0;

    card.addEventListener('touchstart', function (e) {
        if (touchDrag) return; 
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        touchDrag = { card: card, moved: false };
    }, { passive: true });

    card.addEventListener('touchmove', function (e) {
        if (!touchDrag || touchDrag.card !== card) return;
        const t = e.touches[0];

        if (!touchDrag.moved) {
            if (Math.abs(t.clientX - startX) < 10 && Math.abs(t.clientY - startY) < 10) return;
            touchDrag.moved = true;
            card.classList.remove('drift', 'card_right', 'card_wrong');
            card.style.position = 'fixed';
            card.style.pointerEvents = 'none';
        }

        card.style.left = (t.clientX - card.offsetWidth / 2) + 'px';
        card.style.top = (t.clientY - card.offsetHeight / 2) + 'px';
    }, { passive: false });

    card.addEventListener('touchend', function (e) {
        if (!touchDrag || touchDrag.card !== card) return;

        if (touchDrag.moved) {
            const last = e.changedTouches[0];
            const target = document.elementFromPoint(last.clientX, last.clientY);
            const box = target ? target.closest('.box') : null;

            card.style.position = '';
            card.style.left = '';
            card.style.top = '';
            card.style.pointerEvents = '';
            card.classList.remove('dragging');

            if (box) {
                box.appendChild(card);
            } else {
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

    card.addEventListener('click', function (e) {
        e.stopPropagation();
        card.classList.remove('card_right', 'card_wrong');
        if (card.parentElement !== field) {
            field.appendChild(card);
            if (card.dataset.drift) setDrift(card);
        }
    });
}

function topTable(level, subLevel) {
    const results = [];
    for (const u of loadUsers()) {
        let best = null;
        for (const r of u.stats) {
            if (String(r.level) === String(level) && String(r.sub) === String(subLevel)) {
                if (level === '4') {
                    if (best === null || r.time > best) best = r.time;
                } else {
                    if (best === null || r.time < best) best = r.time;
                }
            }
        }
        if (best !== null) results.push({ user: u.login, value: best });
    }

    if (level === '4') {
        results.sort(function (a, b) { return b.value - a.value; });
    } else {
        results.sort(function (a, b) { return a.value - b.value; });
    }

    const table = document.createElement('table');
    table.className = 'result_top';

    const head = document.createElement('tr');
    head.innerHTML = (level === '4')
        ? '<th>Пользователь</th><th>Очки</th>'
        : '<th>Пользователь</th><th>Время</th>';
    table.appendChild(head);

    const top = results.slice(0, 5);
    for (const r of top) {
        const tr = document.createElement('tr');
        if (r.user === currentUser) tr.classList.add('top_me');

        const tdU = document.createElement('td');
        tdU.textContent = r.user;

        const tdT = document.createElement('td');
        tdT.textContent = (level === '4') ? r.value : formatTime(r.value);

        tr.appendChild(tdU);
        tr.appendChild(tdT);
        table.appendChild(tr);
    }

    if (top.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 2;
        td.textContent = 'Рекордов пока нет';
        td.style.textAlign = 'center';
        tr.appendChild(td);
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

    if (currentLevel === '1' && currentSub === '4')
    {
        let res = checkAnswersSecretLevel1(boxList, fieldCards);
        right = res[0];
        wrong = res[1];
        unplaced = res[2];
    }
    else if (currentLevel === '2' && currentSub === '4')
    {
        let res = checkAnswersSecretLevel2(boxList, fieldCards);
        right = res[0];
        wrong = res[1];
        unplaced = res[2];
    }
    else 
    {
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
        }, 8000);

        return;
    }
}


function startLevel(levelNum, subNum) {
    currentLevel = String(levelNum);
    currentSub = String(subNum);    

    const game_block = document.getElementById('game_block');
    game_block.innerHTML = ''; 

    const sub = RULES[levelNum].sublevels[subNum];

    const status_bar = document.createElement('div');
    status_bar.id = 'status_bar';

    const name_item = document.createElement('div');
    name_item.className = 'status_item';
    name_item.textContent = RULES[levelNum].name + ' — ' + sub.sub_l_name;

    const rule_item = document.createElement('div');
    rule_item.id = 'rule_item'
    rule_item.className = 'status_item';
    rule_item.textContent = sub.rule;

    const timer_item = document.createElement('div');
    timer_item.className = 'status_item';
    if (levelNum !== '4') {
        timer_item.innerHTML = '<span class="timer_num">00</span><span class="timer_colon">:</span>' +
            '<span class="timer_num">00</span>';
    }
    status_bar.appendChild(name_item);
    status_bar.appendChild(rule_item);
    status_bar.appendChild(timer_item);
    game_block.appendChild(status_bar);

    const nums = timer_item.querySelectorAll('.timer_num');
    roundStart = Date.now();
    const start = roundStart;
    
    if (levelNum !== '4') {timerInterval = setInterval(() => {
        const total = Math.round((Date.now() - start) / 1000);
        nums[0].textContent = String(Math.floor(total / 60)).padStart(2, '0');
        nums[1].textContent = String(total % 60).padStart(2, '0');
    }, 1000);
    }
    field = document.createElement('div');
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

    if (currentLevel === '3') {
        field.style.position = 'relative';
    } else {
        field.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))';
    }

    field.addEventListener('click', e => e.stopPropagation());

    const boxes = document.createElement('div');
    boxes.id = 'boxes';

    game_block.appendChild(field);
    game_block.appendChild(boxes);


    const controls = document.createElement('div');
    controls.id = 'controls';

    if (levelNum !== '4' && levelNum !== '5') {
        const check_btn = document.createElement('button');
        check_btn.id = 'check_btn';
        check_btn.className = 'button';
        check_btn.textContent = 'Проверить';
        check_btn.addEventListener('click', checkAnswers);
        controls.appendChild(check_btn);
    }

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


    let source = [];
    if (levelNum === '1')
    {
        source = CARDS;
    }
    else 
    {
        source = CARDS_ASSOC;
    }
    let selected = [...source].sort(() => Math.random() - 0.5).slice(0, card_cnt);

    if (levelNum === '2' && subNum === '4' || levelNum === '4' || levelNum === '5'){}
    else{
        renderBoxes();
    }


    if (levelNum === '1') 
    {
        if (subNum !== '4') 
        {
            playLevel1(selected);
        }
        else 
        {
            const rule = [...RULES_COMBINATIONS].sort(() => Math.random() - 0.5)[0];
            
            currentRule = rule;

            selected = chooseCardsForSecret();
            
            rule_item.innerHTML = rule_item.innerHTML + '<br><b>' + rule.text + '</b>';
            playSecretLevel1(selected);
        }
    }
    else if (levelNum === '2')
    {
        if (subNum !== '4')
        {
            playLevel2(selected);
        }
        else 
        {
            const rule = [...RULES_TYPE].sort(() => Math.random() - 0.5)[0];
            currentRule = rule;
            if (currentRule.type === 5)
            {
                let letter = [...LETTERS].sort(() => Math.random() - 0.5)[0];
                currentLetter = letter;
                rule_item.innerHTML = rule_item.innerHTML + '<br><b>' + rule.text + '</b>';

                RULES_TYPE[4].box[0].right = []; 
                RULES_TYPE[4].box[1].right = [];
                for (const w of FULL) {
                    if (w.word.includes(currentLetter)) {
                        RULES_TYPE[4].box[0].right.push(w.word);
                    } else {
                        RULES_TYPE[4].box[1].right.push(w.word);
                    }
                }
            }
            else
            {
                rule_item.innerHTML = rule_item.innerHTML + '<br><b>' + rule.text + '</b>';
            }
            renderBoxes();
            selected = chooseCardsForSecret2();
            playSecretLevel2(selected);
        }
    }
    else if (levelNum === '3')
    {
        idInput = document.createElement('input');
        idInput.id = 'id_input';
        idInput.type = 'text';
        idInput.inputMode = 'numeric';
        idInput.placeholder = '№ карточки';

        const statusBar = document.getElementById('status_bar');
        statusBar.appendChild(idInput);

        idInput.addEventListener('input', function () {
            idInput.value = idInput.value.replace(/\D/g, '');
        });

        idInput.style.display = 'inline-block';
        idInput.value = '';
        idInput.focus();

        playLevel3(selected);
    }
    else if (levelNum === '4') {
        playLevel4();
    }
    else if (levelNum === '5') {
        playLevel5();
    }
    requestAnimationFrame(() => {
        game_block.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
}

function Return() {
    if (typeof stopLevel4 === 'function') stopLevel4();
    if (typeof stopLevel5 === 'function') stopLevel5();
    currentLevel = null;
    currentSub = null;
    roundStart = null;
    card_id = 1;
    showLevelMenu(openLevelEl);
}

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
        sublevel_rule.id = 'sublevel_rule';
        sublevel_rule.textContent = sub.rule;

        const best = getBestTime(level.dataset.level, subNum);
        const sublevel_static = document.createElement('p');
        if (best !== null) {
            if (level.dataset.level === '4') {
                let maxScore = 0;
                for (const u of loadUsers()) {
                    for (const r of u.stats) {
                        if (String(r.level) === '4' && String(r.sub) === String(subNum)) {
                            if (r.time > maxScore) maxScore = r.time;
                        }
                    }
                }
                sublevel_static.textContent = 'Лучший счёт: ' + maxScore;
            } else {
                sublevel_static.textContent = 'Лучшее время: ' + formatTime(best);
            }
        }
        else{
            sublevel_static.textContent = 'Результатов ещё нет';
        }
        sublevel_item.appendChild(sublevel_name);
        sublevel_item.appendChild(sublevel_rule);
        sublevel_item.appendChild(sublevel_static);

        sublevel_item.addEventListener('click', (e) => {
            e.stopPropagation();
            startLevel(level.dataset.level, subNum);
            console.log(level.dataset.level);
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
