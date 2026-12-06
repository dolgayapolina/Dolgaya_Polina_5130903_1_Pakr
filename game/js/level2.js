function setDrift(card) {
    card.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    card.style.setProperty('--dy', (Math.random() * 60 - 30) + 'px');
    card.style.setProperty('--rot', (Math.random() * 30 - 15) + 'deg');
    card.style.setProperty('--dur', (3 + Math.random() * 4) + 's');
    card.classList.add('drift');
}

function playLevel2(selected, field) {
    for (const item of selected) {
        const card = createCard(item);
        attachDrag(card, field);
        card.dataset.drift = 'yes';
        setDrift(card);
        field.appendChild(card);
    }
}


function chooseCardsForSecret2(){
    let selected = [];
    
    if (currentRule.type === 1 || currentRule.type === 3 || currentRule.type === 5)
    {
        selected = [...FULL].sort(() => Math.random() - 0.5).slice(0, card_cnt);
    }
    else if (currentRule.type === 2)
    {
        selected = [...LIVE, ...NOT_LIVE].sort(() => Math.random() - 0.5).slice(0, card_cnt);
    }
    else if (currentRule.type === 4)
    {
        selected = [...FRUITS, ...VEGETABLES].sort(() => Math.random() - 0.5).slice(0, card_cnt);
    }
    return selected;
}
function playSecretLevel2(selected, field) {
    const u = loadUsers().find(x => x.login === currentUser);
    if (!u || !Array.isArray(u.stats)) {
        return;
    }

    const passed = new Set();
    for (const r of u.stats) {
        if (String(r.level) === '2' && ['1', '2', '3'].includes(String(r.sub))) {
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
        card.dataset.drift = 'yes';
        card.style.color = 'car(--grey)';
        setDrift(card);
        field.appendChild(card);
    }
}

function checkAnswersSecretLevel2(boxList, fieldCards) {
    let right = 0;
    let wrong = 0;
    let unplaced = fieldCards.length;

    for (let i = 0; i < boxList.length; i++) {
        const rightList = currentRule.box[i].right;

        for (const card of boxList[i].querySelectorAll('.card')) {
            if (rightList.includes(card.textContent)) {
                right++;
                card.classList.add('card_right');
            } else {
                wrong++;
                card.classList.add('card_wrong');
            }
        }
    }

    return [right, wrong, unplaced];
}