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
                card.classList.remove('card_pick');
                return;
            }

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