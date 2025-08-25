const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const dbPath = path.resolve(__dirname, 'data', 'messenger.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
    } else {
        console.log('Подключение к SQLite базе данных установлено');
        initializeDatabase();
    }
});

function initializeDatabase() {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Ошибка создания таблицы пользователей:', err);
        } else {
            console.log('Таблица пользователей готова');
        }
    });
}

function hashPassword(password, salt) {
    return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

function generateSalt() {
    return crypto.randomBytes(16).toString('hex');
}

module.exports = {
    db,
    hashPassword,
    generateSalt,
    
    registerUser: function(username, password, callback) {
        const salt = generateSalt();
        const passwordHash = hashPassword(password, salt);
        
        db.run(
            'INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)',
            [username, passwordHash, salt],
            function(err) {
                if (err) {
                    callback(err);
                } else {
                    callback(null, { id: this.lastID, username });
                }
            }
        );
    },
    
    authenticateUser: function(username, password, callback) {
        db.get(
            'SELECT id, username, password_hash, salt FROM users WHERE username = ?',
            [username],
            (err, row) => {
                if (err) {
                    callback(err);
                } else if (!row) {
                    callback(new Error('Пользователь не найден'));
                } else {
                    const hashedPassword = hashPassword(password, row.salt);
                    if (hashedPassword === row.password_hash) {
                        callback(null, { id: row.id, username: row.username });
                    } else {
                        callback(new Error('Неверный пароль'));
                    }
                }
            }
        );
    }
};