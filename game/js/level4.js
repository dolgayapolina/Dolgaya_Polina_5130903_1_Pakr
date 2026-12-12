let basketAnimId = null;
let activeBasket = null;
let fallingWords = [];
let spawnTimeoutId = null;
let basketClockId = null;
let basketTimeLeft = BASKET_ROUND_TIME;
let basketScore = 0;
let keysLeft = false;
let keysRight = false;
let basketScoreEl = null;
let basketTimeEl = null;
let lastFrameTime = null;
let basketGameActive = false;

function createBaskets() {
    const categories = [...BASKET_TYPES].sort(() => Math.random() - 0.5).slice(0, Number(currentSub));

    for (let i = 0; i < Number(currentSub); i++ )
    {
        const wrap = document.createElement('div');
        wrap.className = 'basket_wrap';

        const basket = document.createElement('div');
        basket.className = 'basket';
        basket.dataset.type = categories[i].type;
        basket.dataset.category = categories[i].label;
        basket.dataset.id = String(i + 1);
        wrap.appendChild(basket);

        const title = document.createElement('span');
        title.className = 'basket_title';
        title.textContent = (i + 1) + '. ' + categories[i].label;
        wrap.appendChild(title);

        wrap.addEventListener('click', function (e) {
            e.stopPropagation();
            activateBasket(basket);
        });

        field.appendChild(wrap);

        const fieldW = field.clientWidth;
        const slot = fieldW / (Number(currentSub) + 1);
        wrap.x = slot * (i + 1) - basket.offsetWidth / 2;
        wrap.x = Math.max(0, Math.min(fieldW - wrap.offsetWidth, wrap.x));
        wrap.style.left = wrap.x + 'px';
    }
}

function activateBasket(basket) {
    if (!basket || activeBasket === basket) return;
    if (activeBasket) activeBasket.classList.remove('basket_active');
    activeBasket = basket;
    activeBasket.classList.add('basket_active');
}

function spawnWord() {
    if (!basketGameActive) return;
    if (fallingWords.length >= BASKET_MAX_WORDS) return;

    const item = BASKET_WORDS[Math.floor(Math.random() * BASKET_WORDS.length)];

    const el = document.createElement('div');
    el.className = 'fall_word';
    el.dataset.type = item.type;
    el.textContent = item.word;
    field.appendChild(el);

    const maxLeft = Math.max(0, field.clientWidth - el.offsetWidth);
    const startX = Math.random() * maxLeft;

    const wordObj = {
        el: el,
        type: item.type,                   
        x: startX,
        y: -el.offsetHeight - 10,
        speed: BASKET_FALL_SPEED * (1 + Math.random() * 0.8)
    };
    fallingWords.push(wordObj);

    el.style.left = wordObj.x + 'px';
    el.style.top = wordObj.y + 'px';
}

function scheduleNextSpawn() {
    if (!basketGameActive) return;
    const delay = 1000 + Math.random() * 1000;
    spawnTimeoutId = setTimeout(function () {
        spawnWord();
        scheduleNextSpawn();
    }, delay);
}

function addScore(delta) {
    basketScore += delta;
    if (basketScoreEl) basketScoreEl.textContent = 'Очки: ' + basketScore;
}

function wordRect(w) {
    return {
        left: w.x,
        right: w.x + w.el.offsetWidth,
        top: w.y,
        bottom: w.y + w.el.offsetHeight
    };
}

function basketRect(b) {
    const wrap = b.parentElement;
    const captionH = wrap.offsetHeight - b.offsetTop - b.offsetHeight;
    const lift = (b === activeBasket) ? BASKET_ACTIVE_LIFT : 0;
    const bottom = field.clientHeight - captionH - lift;
    return {
        left: wrap.x,
        right: wrap.x + b.offsetWidth,
        top: bottom - b.offsetHeight,
        bottom: bottom
    };
}

function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
function createSparkles(x, y) {
    // Количество звездочек в салюте
    const count = 8; 
    
    for (let i = 0; i < count; i++) {
        const star = document.createElement('img');
        star.src = '../images/spark.png';
        star.className = 'sparkle';
        
        star.style.left = x + 'px';
        star.style.top = y + 'px';
        
        const angle = Math.random() * Math.PI * 2;
        const distance = 80 + Math.random() * 80;
        
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance - 60; 
        
        star.style.setProperty('--tx', tx + 'px');
        star.style.setProperty('--ty', ty + 'px');
        
        field.appendChild(star);
    
        setTimeout(() => star.remove(), 1000);
    }
}

function shakeBasket(basket) {
    const wrap = basket.parentElement;
    wrap.classList.add('shake');
    setTimeout(() => {
        wrap.classList.remove('shake');
    }, 400);
}

function basketLoop(now) {
    if (!basketGameActive) return;

    const dt = lastFrameTime === null ? 0 : Math.min((now - lastFrameTime) / 1000, 0.1);
    lastFrameTime = now;

    const fieldW = field.clientWidth;
    const fieldH = field.clientHeight;

    if (activeBasket) {
        const wrap = activeBasket.parentElement;
    
        if (keysLeft) wrap.x -= BASKET_MOVE_SPEED * dt;
        if (keysRight) wrap.x += BASKET_MOVE_SPEED * dt;
    
        const maxLeft = fieldW - wrap.offsetWidth;
        if (wrap.x < 0) wrap.x = 0;                        
        if (wrap.x > maxLeft) wrap.x = maxLeft;          
        wrap.style.left = wrap.x + 'px';
    }

    for (let i = fallingWords.length - 1; i >= 0; i--) {
        const w = fallingWords[i];
        w.y += w.speed * dt;
        w.el.style.top = w.y + 'px';

        let caught = false;
        const wr = wordRect(w);

        if (activeBasket && rectsOverlap(wr, basketRect(activeBasket))) {
            
            if (w.type === activeBasket.dataset.type)
            {
                const wrap = activeBasket.parentElement;
                const basketCenterX = wrap.x + activeBasket.offsetLeft + (activeBasket.offsetWidth / 2);
                
                const captionH = wrap.offsetHeight - activeBasket.offsetTop - activeBasket.offsetHeight;
                const basketCenterY = fieldH - captionH - BASKET_ACTIVE_LIFT - (activeBasket.offsetHeight / 2);

                createSparkles(basketCenterX, basketCenterY);
                addScore(1);
            }
            else {
                addScore(-1);
                shakeBasket(activeBasket);
            }
            caught = true;
        }
        
        if (caught) {
            w.el.remove();
            fallingWords.splice(i, 1);
            continue;
        }
        
        if (w.y >= fieldH - w.el.offsetHeight) {
            w.el.remove();
            fallingWords.splice(i, 1);
        }
    }

    basketAnimId = requestAnimationFrame(basketLoop);
}

function endBasketGame() {
    if (!basketGameActive) return;

    const game_block = document.getElementById('game_block');
    if (!game_block) return;

    const finalScore = basketScore;

    stopLevel4();

    const old = document.getElementById('win_popup');
    if (old) old.remove();

    const popup = document.createElement('div');
    popup.id = 'win_popup';
    popup.innerHTML =
        '<p class="win_title">Время вышло!</p>' +
        '<p>Ваш счёт: <b>' + finalScore + '</b></p>';
    game_block.appendChild(popup);

    if (currentSub) {
        saveResult(currentLevel, currentSub, finalScore);
    }
    popup.appendChild(topTable(currentLevel, currentSub));

    field.classList.remove('catch_field');
    field.querySelectorAll('.basket_wrap, .fall_word, .float_label').forEach(el => el.remove());

    if (basketScoreEl && basketScoreEl.parentElement) basketScoreEl.remove();
    if (basketTimeEl && basketTimeEl.parentElement) basketTimeEl.remove();
    basketScoreEl = null;
    basketTimeEl = null;

    winTimeout = setTimeout(() => {
        popup.remove();
        Return();
    }, 8000);
}

function stopLevel4() {
    basketGameActive = false;

    if (spawnTimeoutId !== null) {
        clearTimeout(spawnTimeoutId);
        spawnTimeoutId = null;
    }

    if (basketClockId !== null) {
        clearInterval(basketClockId);
        basketClockId = null;
    }

    if (basketAnimId !== null) {
        cancelAnimationFrame(basketAnimId);
        basketAnimId = null;
    }

    keysLeft = false;
    keysRight = false;
    activeBasket = null;

    for (const w of fallingWords) {
        if (w.el && w.el.parentElement) w.el.remove();
    }
    fallingWords = [];
}

function playLevel4() {

    field.classList.add('catch_field');

    basketScore = 0;
    basketTimeLeft = BASKET_ROUND_TIME;
    basketGameActive = true;

    let status_bar = document.getElementById('status_bar');
    basketScoreEl = document.createElement('div');
    basketScoreEl.className = 'status_item';
    basketScoreEl.textContent = 'Очки: 0';

    basketTimeEl = document.createElement('div');
    basketTimeEl.className = 'status_item';
    basketTimeEl.textContent = 'Осталось: ' + BASKET_ROUND_TIME + ' с';

    status_bar.appendChild(basketScoreEl);
    status_bar.appendChild(basketTimeEl);
    
    createBaskets();

    spawnWord();
    spawnWord();
    scheduleNextSpawn();

    basketClockId = setInterval(() => {
        if (!basketGameActive) return;
        basketTimeLeft--;
        if (basketTimeEl) basketTimeEl.textContent = 'Осталось: ' + basketTimeLeft + ' с';
        if (basketTimeLeft <= 0) endBasketGame();
    }, 1000);

    
    lastFrameTime = null;
    requestAnimationFrame(basketLoop)
}


document.addEventListener('keydown', function (e) {
    if (currentLevel !== '4' || !basketGameActive) return;
    if (e.target && e.target.tagName === 'INPUT') return;

    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        keysLeft = true;
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        keysRight = true;
    } else if (/^[1-3]$/.test(e.key)) {
        for (const b of field.querySelectorAll('.basket')) {
            if (b.dataset.id === e.key) {  
                activateBasket(b);
                break;
            }
        }
    }
});

document.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowLeft') keysLeft = false;
    if (e.key === 'ArrowRight') keysRight = false;
});
