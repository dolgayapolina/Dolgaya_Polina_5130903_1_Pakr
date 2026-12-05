function loadUsers() {
    const data = JSON.parse(localStorage.getItem('users') || '[]');
    return Array.isArray(data) ? data : [];
}

function saveUsers(list) {
    localStorage.setItem('users', JSON.stringify(list));
}

function authMessage(text) {
    document.getElementById('auth_msg').textContent = text;
}

function tryEnter() {
    const name = document.getElementById('name_input').value.trim();
    const pass = document.getElementById('pass_input').value;

    if (!name || !pass) {
        authMessage('Заполни оба поля');
        return;
    }

    const users = loadUsers();
    const u = users.find(x => x.login === name);

    if (u !== undefined) {
        if (u.password !== pass) {
            authMessage('Такое имя уже есть, но пароль не совпадает');
            return;
        }
    } else {
        users.push({ login: name, password: pass, stats: [] });
        saveUsers(users);
    }

    localStorage.setItem('currentUser', name);
    location.href = '../game/html/game.html';
}

document.getElementById('enter_btn').addEventListener('click', tryEnter);

document.getElementById('pass_input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') tryEnter();
});
