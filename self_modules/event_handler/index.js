const fs = require('fs');
const path = require('path');

const eventsPath = path.join(__dirname, '../../events');
const loadedEvents = new Set();

// Loads events/<name>/index.js. Each module registers its own listeners on the client.
// Called again by /reload, so listeners added by the previous load are removed first.
module.exports = (bot, db) => {
    for (const event of loadedEvents) bot.removeAllListeners(event);
    loadedEvents.clear();

    for (const folder of fs.readdirSync(eventsPath)) {
        const indexPath = path.join(eventsPath, folder, 'index.js');
        if (!fs.existsSync(indexPath)) continue;
        delete require.cache[require.resolve(indexPath)];

        try {
            const before = new Set(bot.eventNames());
            require(indexPath)(bot, db);
            for (const name of bot.eventNames()) if (!before.has(name)) loadedEvents.add(name);
            console.log(`Loaded events from folder: ${folder}`);
        } catch (err) {
            console.error(`Error loading events from folder: ${folder}`, err);
        }
    }
};
