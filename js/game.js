// ===== Настройки =====

let box_cnt = 3; 
let draggedCard = null;
let currentCard = null;
let currentLevel = null;
const currentUser = localStorage.getItem('currentUser');
if (!currentUser) {
    window.location.href = 'auth.html';
}

// ===== Отрисовка ящиков =====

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
        box.addEventListener('dragover', function (e) {
            e.preventDefault();
        });

        box.addEventListener('drop', function (e) {
            e.preventDefault();
            if (draggedCard) {
                draggedCard.classList.remove('drift');
                box.appendChild(draggedCard);
                draggedCard = null;
            }
        });

        boxes.appendChild(box);
    }

    boxes.addEventListener('click', function (e) {
        e.stopPropagation();
    });
}


function attachDrag(card, field) {
    card.draggable = true;

    card.addEventListener('dragstart', function () {
        draggedCard = card;
        card.classList.remove('card_right', 'card_wrong');
        card.classList.add('dragging');
        card.classList.remove('drift');
    });

    card.addEventListener('dragend', function () {
        draggedCard = null;
        card.classList.remove('dragging');
    });

    card.addEventListener('click', function (e) {
        e.stopPropagation(); 
        card.classList.remove('card_right', 'card_wrong');
        card
        if (card.parentElement !== field) {
            field.appendChild(card);
            if (card.dataset.drift) {
                setDrift(card); 
            }
        }
    });
}


function shuffleLetters(word) {
    if (word.length < 2) return word; // одну букву перемешивать нечего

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


function createCard(item, levelNum, subNum) {
    const card = document.createElement('div');
    card.className = 'card';

    if (levelNum === '3') {
        card.textContent = shuffleLetters(item.word);
    } else {
        card.textContent = item.word;
    }

    card.style.color = 'var(--' + item.font + ')';
    card.style.backgroundColor = 'var(--' + item.bg + ')';

    let answer;
    if (subNum === '1') {
        answer = (levelNum === '1') ? item.wordColor : item.assoc;
    } else if (subNum === '2') {
        answer = item.font;
    } else {
        answer = item.bg;
    }
    card.dataset.answer = answer;

    return card;
}

// ===== Механики уровней =====

// Уровень 1: обычные карточки со словами
function playLevel1(selected, field, subNum) {
    for (const item of selected) {
        const card = createCard(item, '1', subNum);
        attachDrag(card, field);
        field.appendChild(card);
    }
}

function setDrift(card) {
    card.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    card.style.setProperty('--dy', (Math.random() * 60 - 30) + 'px');
    card.style.setProperty('--rot', (Math.random() * 30 - 15) + 'deg');
    card.style.setProperty('--dur', (3 + Math.random() * 4) + 's');
    card.classList.add('drift');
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

function unpickCurrent() {
    if (currentCard) {
        currentCard.classList.remove('card_pick');
        currentCard = null;
    }
}

function playLevel3(selected, field, subNum) {
    for (const item of selected) {
        const card = createCard(item, '3', subNum);

        card.addEventListener('click', function (e) {
            e.stopPropagation();
            if (card.parentElement !== field) {
                field.appendChild(card);
                card.classList.remove('card_ready', 'card_pick');
                return;
            }

            if (card.dataset.solved) {
                if (currentCard === card) return; 
                unpickCurrent();                  
                currentCard = card;
                card.classList.add('card_pick');  
                return;
            }

            if (currentCard) {
                currentCard.classList.remove('card_pick');
                currentCard = null;
            }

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

    field.addEventListener('click', function () {
        unpickCurrent();
    });

    document.querySelectorAll('#boxes .box').forEach(function (box) {
        box.addEventListener('click', function (e) {
            e.stopPropagation();
            if (!currentCard) return;
            currentCard.classList.remove('card_ready', 'card_pick');
            box.appendChild(currentCard);
            currentCard = null;
        });
    });
}


function checkAnswers() {
    const boxList = document.querySelectorAll('#boxes .box');
    const boxColors = [...boxList].map(b => b.dataset.color); // какие ящики вообще есть
    
    const fieldCards = field.querySelectorAll('.card');
    
    let right = 0;
    let wrong = 0;
    let unplaced = 0;  // соответствует правилам, но лежит на поле
    let unsolved = 0;
    for (const c of document.querySelectorAll('.card')) {
        c.classList.remove('card_right', 'card_wrong');
    }


    for (const box of boxList) {
        const cardsInBox = box.querySelectorAll('.card');

        for (const card of cardsInBox) {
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
        const canPlace = boxColors.includes(card.dataset.answer);
        if (canPlace) {
            unplaced++;     
        }

        result.innerHTML =
        '<p class="result_text">' +
        '<span class="res_ok">Верно: ' + right + '</span> | ' +
        '<span class="res_err">Ошибок: ' + wrong + '</span> | ' +
        '<span class="res_left">Не разложено: ' + unplaced + '</span>' +
        '</p>';
    }
}


function CreateSublevels(game_block, level) {
    const sublevels = document.createElement('div');
    sublevels.id = 'sublevels';

    const levelRules = RULES[level.dataset.level].sublevels;
    for (const [subNum, sub] of Object.entries(levelRules)) {
        const sublevel_item = document.createElement('div');
        sublevel_item.className = 'sublevel_item';
        sublevel_item.dataset.sub = subNum;
        sublevel_item.dataset.level = level.dataset.level;

        const sublevel_name = document.createElement('p');
        sublevel_name.textContent = sub.sub_l_name;

        const sublevel_rule = document.createElement('p');
        sublevel_rule.textContent = sub.rule;

        // const best = getBestTime(level.dataset.level, subNum);
        // const sublevel_static = document.createElement('p');
        // sublevel_static.textContent = best !== null
        //     ? 'Лучшее время: ' + best + ' с'
        //     : 'Ещё не пройден';

        sublevel_item.appendChild(sublevel_name);
        sublevel_item.appendChild(sublevel_rule);
        //sublevel_item.appendChild(sublevel_static);

        sublevel_item.addEventListener('click', (e) => {
            e.stopPropagation();
            setTimeout(() => startLevel(level.dataset.level, subNum));
        });

        sublevels.appendChild(sublevel_item);
    }
    game_block.appendChild(sublevels);
}


let openLevelEl = null;


function startGame() {
    const levels = document.getElementsByClassName('level');
    for (const level of levels) {
        level.addEventListener('click', () => {

            if (level.querySelector('#game_block')) return;

            if (currentLevel !== null) return;


            document.querySelectorAll('#game_block').forEach(b => b.remove());
            openLevelEl = level;

            const game_block = document.createElement('div');
            game_block.id = 'game_block';

            game_block.addEventListener('click', function (e) {
                e.stopPropagation();
            });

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
            CreateSublevels(game_block, level);
            level.append(game_block);
        });
    }
}

function Return() {
    currentLevel = null;
    currentSub = null;
    roundStart = null;

    const game_block = document.getElementById('game_block');
    game_block.innerHTML = '';

    const status_bar = document.createElement('div');
    status_bar.id = 'status_bar';

    const status_item = document.createElement('div');
    status_item.className = 'status_item';
    status_item.textContent = RULES[openLevelEl.dataset.level].name;

    const status_item_rule = document.createElement('div');
    status_item_rule.className = 'status_item';
    status_item_rule.textContent = RULES[openLevelEl.dataset.level].text;

    status_bar.appendChild(status_item);
    status_bar.appendChild(status_item_rule);

    game_block.appendChild(status_bar);
    CreateSublevels(game_block, openLevelEl);
};
    

function startLevel(levelNum, subNum) {
    const game_block = document.getElementById('game_block');

    const status_bar = document.getElementById('status_bar');
    status_bar.innerHTML = '';

    const sub = RULES[levelNum].sublevels[subNum];

    const name_item = document.createElement('div');
    name_item.className = 'status_item';
    name_item.textContent = RULES[levelNum].name + ' — ' + sub.sub_l_name;

    const rule_item = document.createElement('div');
    rule_item.className = 'status_item';
    rule_item.textContent = sub.rule;

    const timer_item = document.createElement('div');
    timer_item.className = 'status_item';
    timer_item.innerHTML = 'Время: <span class="timer_value">0</span> с';

    status_bar.appendChild(name_item);
    status_bar.appendChild(rule_item);
    status_bar.appendChild(timer_item);

    const timer_value = timer_item.querySelector('.timer_value');
    const start = Date.now();
    timerInterval = setInterval(() => {
        timer_value.textContent = Math.round((Date.now() - start) / 1000);
        timer_value.classList.remove('tick');
        void timer_value.offsetWidth; 
        timer_value.classList.add('tick');
    }, 1000);

    const sublevels = document.getElementById('sublevels');
    sublevels.classList.add('fading');
    sublevels.innerHTML = '';
    sublevels.classList.remove('fading');

    const field = document.createElement('div');
    field.id = 'field';

    field.addEventListener('dragover', function (e) {
        e.preventDefault();
    });

    field.addEventListener('drop', function (e) {
        e.preventDefault();
        if (draggedCard) {
            field.appendChild(draggedCard);
            if (draggedCard.dataset.drift) {
                setDrift(draggedCard);
            }
            draggedCard = null;
        }
    });

    field.addEventListener('click', function (e) {
        e.stopPropagation();
    });

    const boxes = document.createElement('div');
    boxes.id = 'boxes';

    game_block.appendChild(field);
    game_block.appendChild(boxes);

    let shuffled;
    if (levelNum === '1') {
        shuffled = [...CARDS].sort(() => Math.random() - 0.5);
    } else {
        shuffled = [...CARDS_ASSOC].sort(() => Math.random() - 0.5);
    }

    const selected = shuffled.slice(0, 12);
    

    renderBoxes();
    if (levelNum==='1') {
        playLevel1(selected, field, subNum);
        currentLevel = 1;
    }
    else if (levelNum==='2') {
        playLevel2(selected, field, subNum);
        currentLevel = 2;
    }
    else if (levelNum==='3') {
        playLevel3(selected, field, subNum);
        currentLevel = 3;
    }


    const controls = document.createElement('div');
    controls.id = 'controls';
    controls.addEventListener('click', function (e) {
        e.stopPropagation();
    });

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

startGame();