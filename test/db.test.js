// Runs the database layer against a real MySQL/MariaDB server.
// Set TEST_DB_HOST / TEST_DB_PORT / TEST_DB_USER / TEST_DB_PASSWORD / TEST_DB_NAME.
// The database is created and dropped by the test, so its name must contain "test".
// Skipped when no server is reachable.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

const settings = {
    host: process.env.TEST_DB_HOST || '127.0.0.1',
    port: Number(process.env.TEST_DB_PORT) || 3306,
    user: process.env.TEST_DB_USER || 'root',
    password: process.env.TEST_DB_PASSWORD || '',
    database: process.env.TEST_DB_NAME || 'lethebot_test',
};

test('database layer', async (t) => {
    if (!/test/i.test(settings.database)) throw new Error('TEST_DB_NAME must contain "test"');

    let admin;
    try {
        admin = await mysql.createConnection({ ...settings, database: undefined, multipleStatements: true });
    } catch (error) {
        t.skip(`no database server (${error.code || error.message})`);
        return;
    }

    const schema = fs.readFileSync(path.join(__dirname, '../config/schema.sql'), 'utf8')
        .replaceAll('lethebot', settings.database);
    await admin.query(`DROP DATABASE IF EXISTS \`${settings.database}\``);
    await admin.query(schema);

    process.env.DB_TABLE = 'members';
    const db = require('../self_modules/db_handler');
    db.getPool(settings);

    try {
        await t.test('a new user gets the defaults', async () => {
            await db.createUser('111', 3);
            const user = await db.getUser('111');
            assert.equal(user.xp, 3);
            assert.equal(user.level, 1);
            assert.equal(user.currency, 0);
            assert.equal(await db.getUser('999'), null);
        });

        await t.test('setStats updates and creates rows', async () => {
            await db.setStats('111', { xp: 10, level: 4, currency: 7 });
            await db.setStats('222', { xp: 50, level: 9, currency: 2 });
            assert.equal((await db.getUser('111')).level, 4);
            assert.equal((await db.getUser('222')).currency, 2);
        });

        await t.test('topUsers orders by level, then XP', async () => {
            await db.setStats('333', { xp: 60, level: 9, currency: 0 });
            const top = await db.topUsers(2);
            assert.deepEqual(top.map(u => u.userID), ['333', '222']);
        });

        await t.test('warns round-trip as JSON and clear to NULL', async () => {
            assert.deepEqual(await db.getWarns('444'), []);
            await db.setWarns('444', [{ reason: 'spam' }, { reason: "it's a 'quote'" }]);
            assert.deepEqual((await db.getWarns('444')).map(w => w.reason), ['spam', "it's a 'quote'"]);
            await db.setWarns('444', []);
            assert.equal((await db.getUser('444')).warns, null);
        });

        await t.test('values are never run as SQL', async () => {
            const sneaky = "1' OR '1'='1";
            assert.equal(await db.getUser(sneaky), null);
            assert.equal(await db.deleteUser(sneaky), false);
            assert.ok(await db.getUser('111'));
        });

        await t.test('deleteUser removes the row', async () => {
            assert.equal(await db.deleteUser('111'), true);
            assert.equal(await db.getUser('111'), null);
        });
    } finally {
        await db.close();
        await admin.query(`DROP DATABASE IF EXISTS \`${settings.database}\``);
        await admin.end();
    }
});
