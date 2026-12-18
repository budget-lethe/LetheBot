const config = require('./config');
const source = require('./source');
const self_modules = require('./self_modules');

async function main() {
    const missing = config.required.filter(name => !process.env[name]);
    if (missing.length) {
        console.error(`Missing settings: ${missing.join(', ')}. Copy .env.example to .env and fill it in.`);
        process.exit(1);
    }

    const db = self_modules.db_handler;
    try {
        await db.ping();
        console.log('Connected to the database!');
    } catch (error) {
        console.error('Failed to connect to the database:', error.message);
        process.exit(1);
    }

    self_modules.Init(source.bot, db);
    await source.Init(config.discord.token);

    const shutdown = async () => {
        await source.Unload();
        await db.close();
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
