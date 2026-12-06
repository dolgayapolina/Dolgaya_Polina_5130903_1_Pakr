document.addEventListener('keydown', function (e) {
    if (currentLevel !== '3' || e.target === idInput) return;

    if (/^[0-9]$/.test(e.key)) {
        idInput.value += e.key;
    } else if (e.key === 'Backspace') {
        idInput.value = idInput.value.slice(0, -1);
    } else if (e.key === 'Escape') {
        idInput.value = '';
    } else if (e.key === 'Enter') {
        selectCardById(idInput.value.trim());
        idInput.value = '';
        idInput.focus();
    }
});

function selectCardById(id) {
    if (!id) return;
    const card = field.querySelector('.card[data-id="' + id + '"]');
    if (card) openCard(card);
}


function unpickCurrent() {
    if (currentCard) {
        currentCard.classList.remove('card_pick');
        currentCard = null;
    }
}

function randomizeCardMotion(card) {
    const duration = 8 + Math.random() * 6; 

    card.style.animationName = 'move' + (Math.floor(Math.random() * 10) + 1);
    card.style.animationDuration = duration.toFixed(1) + 's';
    card.style.animationDelay = (-Math.random() * duration).toFixed(1) + 's';
}

function checkAnswerAnnagramma(card, input) {
    const answer = input.value.trim().toUpperCase();
    if (answer === card.dataset.word.toUpperCase()) {
        card.dataset.solved = 'yes';
        card.textContent = card.dataset.id + ' ' + card.dataset.word;
        card.classList.remove('card_wrong');
        currentCard = card;   
        idInput.focus();
        idInput.disabled = false
    } else {
        input.remove();       
        card.classList.remove('card_pick');
        card.classList.add('card_wrong');
        setTimeout(() => card.classList.remove('card_wrong'), 400);
        randomizeCardMotion(card);
        idInput.focus();
    }
}

function createAnswerInput(card) {
    const input = document.createElement('input');
    input.type = 'text';
    input.classList.add('answer_input');
    input.placeholder = 'расшифруй...';
    input.maxLength = 30;

    card.appendChild(input);
    input.focus();
    idInput.disabled = true;

    input.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Enter') {
            checkAnswerAnnagramma(card, input);
        } else if (e.key === 'Escape') {
            input.remove();
            card.classList.remove('card_pick');
            if (currentCard === card) currentCard = null;
            idInput.disabled = false
        }
    });

    input.addEventListener('click', e => e.stopPropagation());

    return input;
}


function openCard(card) {
    if (card.parentElement !== field) {
        field.appendChild(card);
        if (card.dataset.solved) {
            randomizeCardMotion(card);
        }
        card.classList.remove('card_pick');
        card.classList.remove('card_right');
        card.classList.remove('card_wrong');
        return;
    }

    if (card.dataset.solved) {
        if (currentCard === card) return;
        unpickCurrent();
        randomizeCardMotion(card);
        currentCard = card;
        card.classList.add('card_pick');
        return;
    }

    unpickCurrent();
    randomizeCardMotion(card);

    if (card.querySelector('.answer_input')) return;

    card.classList.add('card_pick');   
    createAnswerInput(card);
}


function playLevel3(selected, field) {
    field.classList.add('chaos');

    for (const item of selected) {
        const card = createCard(item);
        randomizeCardMotion(card);

        card.addEventListener('click', function (e) {
            if (card.parentElement === field) return; 
            openCard(card);
        });
        field.appendChild(card);
    }

    field.addEventListener('click', unpickCurrent);

    document.querySelectorAll('#boxes .box').forEach(function (box) {
        box.addEventListener('dblclick', function (e) {
            e.stopPropagation();
            if (!currentCard) return;
            currentCard.style.animationName = '';   
            currentCard.classList.remove('card_pick');
            box.appendChild(currentCard);
            currentCard = null;
        });
    });
}