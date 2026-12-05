const currentUser = localStorage.getItem('currentUser');
if (!currentUser) {
    window.location.href = 'auth.html';
} 

document.getElementById('hello').textContent = 'Привет, ' + currentUser;


function loadUsers() {
    const data = JSON.parse(localStorage.getItem('users') || '[]');
    return Array.isArray(data) ? data : [];
}

function saveUsers(list) {
    localStorage.setItem('users', JSON.stringify(list));
}

function getBestTime(level, sub) {
    const u = loadUsers().find(x => x.login === currentUser);
    if (!u) return null;
    let best = null;
    for (const r of u.stats) {
        if (String(r.level) === String(level) && String(r.sub) === String(sub)) {
            if (best === null || r.time < best) best = r.time;
        }
    }
    return best;
}

function saveResult(level, sub, time) {
    const users = loadUsers();
    const u = users.find(x => x.login === currentUser);
    if (!u) return;
    u.stats.push({ level: level, sub: sub, time: time });
    saveUsers(users);
}