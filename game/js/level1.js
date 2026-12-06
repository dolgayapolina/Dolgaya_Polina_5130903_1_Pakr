function playLevel1(selected, field) {
    for (const item of selected) {
        const card = createCard(item);
        attachDrag(card, field);
        field.appendChild(card);
    }
}

function playSecretLevel1(selected, field) {
    const u = loadUsers().find(x => x.login === currentUser);
    if (!u || !Array.isArray(u.stats)) {
        return;
    }

    const passed = new Set();
    for (const r of u.stats) {
        if (String(r.level) === '1' && ['1', '2', '3'].includes(String(r.sub))) {
            passed.add(String(r.sub));
        }
    }

    if (passed.size < 3 && teaсherMode === false) {
        const error = document.createElement('p');
        error.textContent = 'Уровень недоступен. Пройдите предыдущие уровни';
        error.style.color = 'var(--pink)';
        error.className = 'error-message';
        field.appendChild(error);
        stopTimer();
        return;
    }

    for (const item of selected) {
        const card = createCard(item);
        attachDrag(card, field);
        field.appendChild(card);
    }
}



function chooseCardsForSecret() {
    let right_cnt = 2 + Math.floor(Math.random() * 2);
    
    let wrong_cnt = 0; 
    let right_cards = []
    let wrong_cards = []
    if (currentRule.type === 1)
    {
        wrong_cnt = 11;
        for (const card of CARDS)
        {
            if (card.wordColor === currentRule.wordColor && card.font === currentRule.font && card.bg === currentRule.bg) 
            {
                right_cards.push(card);
            }
        }
    }
    else if (currentRule.type === 2)
    {
        wrong_cnt = card_cnt - right_cnt;
        for (const card of CARDS)
        {
            if (card.wordColor === currentRule.wordColor && card.font === currentRule.font) 
            {
                right_cards.push(card);
            }
        }
    }
    else if (currentRule.type === 3)
    {
        wrong_cnt = card_cnt - right_cnt;
        for (const card of CARDS)
        {
            if (card.wordColor === currentRule.wordColor) 
            {
                right_cards.push(card);
            }
        }
    }
    else if (currentRule.type === 4)
    {
        wrong_cnt = card_cnt - right_cnt;
        for (const card of CARDS)
        {
            if (card.wordColor === currentRule.wordColor && card.bg === currentRule.bg) 
            {
                right_cards.push(card);
            }
        }
    }

    right_cards = right_cards.sort(() => Math.random() - 0.5).slice(0, right_cnt);
    wrong_cards = [...CARDS].sort(() => Math.random() - 0.5).slice(0, wrong_cnt);

    let selected = [...right_cards, ...wrong_cards].sort(() => Math.random() - 0.5);

    return selected;
}

function checkAnswersSecretLevel1(boxList, fieldCards) {
    let right = 0;
    let wrong = 0;
    let unplaced = 0; 

    for (const box of boxList) {
        for (const card of box.querySelectorAll('.card')) {
            if (currentRule.type === 1 && card.dataset.wordColor === currentRule.wordColor && card.dataset.font === currentRule.font && card.dataset.bg === currentRule.bg)
            {
                right++;
                card.classList.add('card_right');
            }
            else if (currentRule.type === 2 && card.dataset.wordColor === currentRule.wordColor && card.dataset.font === currentRule.font)
            {
                right++;
                card.classList.add('card_right');
            }
            else if (currentRule.type === 3 && card.dataset.wordColor === currentRule.wordColor)
            {
                right++;
                card.classList.add('card_right');
            }
            else if (currentRule.type === 4 && card.dataset.wordColor === currentRule.wordColor && card.dataset.bg === currentRule.bg)
            {
                right++;
                card.classList.add('card_right');
            }
            else 
            {
                wrong++;
                card.classList.add('card_wrong');
            }
        }
    }
    for (const card of fieldCards) {
        if (currentRule.type === 1 && card.dataset.wordColor === currentRule.wordColor && card.dataset.font === currentRule.font && card.dataset.bg === currentRule.bg)
        {
            unplaced++;
        }
        else if (currentRule.type === 2 && card.dataset.wordColor === currentRule.wordColor && card.dataset.font === currentRule.font)
        {
            unplaced++;
        }
        else if (currentRule.type === 3 && card.dataset.wordColor === currentRule.wordColor)
        {
            unplaced++;
        }
        else if (currentRule.type === 4 && card.dataset.wordColor === currentRule.wordColor && card.dataset.bg === currentRule.bg)
        {
            unplaced++;
        }
    }

    return [right, wrong, unplaced];
}