const mysql = require('mysql2/promise');
const config = require('../../config');

let pool = null;

function getPool(options = config.db) {
    if (!pool) {
        pool = mysql.createPool({
            host: options.host,
            port: options.port,
            user: options.user,
            password: options.password,
            database: options.database,
            connectionLimit: 5,
        });
    }
    return pool;
}

// Every query goes through here, with values passed as parameters (never
// concatenated into the SQL). `??` is an identifier placeholder for the table.
async function query(sql, params = []) {
    const [rows] = await getPool().query(sql, params);
    return rows;
}

const table = () => config.db.table;

async function ping() {
    await query('SELECT 1');
}

async function getUser(userId) {
    const rows = await query('SELECT * FROM ?? WHERE userID = ?', [table(), userId]);
    return rows[0] || null;
}

async function createUser(userId, xp = 0) {
    await query('INSERT INTO ?? (userID, xp) VALUES (?, ?)', [table(), userId, xp]);
}

// Creates the row if it does not exist yet.
async function setStats(userId, { xp, level, currency }) {
    await query(
        `INSERT INTO ?? (userID, xp, level, currency) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE xp = VALUES(xp), level = VALUES(level), currency = VALUES(currency)`,
        [table(), userId, xp, level, currency],
    );
}

async function deleteUser(userId) {
    const result = await query('DELETE FROM ?? WHERE userID = ?', [table(), userId]);
    return result.affectedRows > 0;
}

async function topUsers(limit) {
    return query('SELECT * FROM ?? ORDER BY level DESC, xp DESC LIMIT ?', [table(), limit]);
}

function parseWarns(user) {
    if (!user || !user.warns) return [];
    try {
        const warns = JSON.parse(user.warns);
        return Array.isArray(warns) ? warns : [];
    } catch {
        return [];
    }
}

async function getWarns(userId) {
    return parseWarns(await getUser(userId));
}

// Creates the row if it does not exist yet. An empty list clears the column.
async function setWarns(userId, warns) {
    const value = warns.length ? JSON.stringify(warns) : null;
    await query(
        'INSERT INTO ?? (userID, warns) VALUES (?, ?) ON DUPLICATE KEY UPDATE warns = VALUES(warns)',
        [table(), userId, value],
    );
}

async function close() {
    if (pool) {
        await pool.end();
        pool = null;
    }
}

module.exports = {
    getPool,
    query,
    ping,
    getUser,
    createUser,
    setStats,
    deleteUser,
    topUsers,
    getWarns,
    setWarns,
    close,
};
