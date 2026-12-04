// все пользователи: { имя: пароль }
function loadUsers() {
    const raw = localStorage.getItem('users');
    return raw ? JSON.parse(raw) : {};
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

    if (users[name] !== undefined) {
        // пользователь есть: пароль должен совпасть
        if (users[name] !== pass) {
            authMessage('Такое имя уже есть, но пароль не совпадает');
            return;
        }
    } else {
        // пользователя нет: регистрируем его молча
        users[name] = pass;
        localStorage.setItem('users', JSON.stringify(users));
    }

    localStorage.setItem('currentUser', name);
    location.href ='../html/game.html';
}

document.getElementById('enter_btn').addEventListener('click', tryEnter);

// вход по Enter из любого поля — мелочь, а приятно
document.getElementById('pass_input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') tryEnter();
});
