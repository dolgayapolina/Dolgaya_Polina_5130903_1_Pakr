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