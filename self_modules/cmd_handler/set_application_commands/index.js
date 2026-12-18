const fs = require('node:fs');
const path = require('node:path');

const foldersPath = path.join(__dirname, '../../../cmds');

// Reads every cmds/<folder>/<command>.js, bypassing the require cache so
// /reload picks up edited files without restarting the bot.
function loadCommandFiles() {
    const loaded = [];

    for (const folder of fs.readdirSync(foldersPath)) {
        const commandsPath = path.join(foldersPath, folder);
        if (!fs.statSync(commandsPath).isDirectory()) continue;

        for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
            const commandPath = path.join(commandsPath, file);
            delete require.cache[require.resolve(commandPath)];

            try {
                const command = require(commandPath);
                if ('data' in command && 'execute' in command) {
                    loaded.push({ folder, command });
                } else {
                    console.log(`[WARNING] The command at ${commandPath} is missing a required "data" or "execute" property.`);
                }
            } catch (error) {
                console.error(`Error loading command: ${commandPath}`, error);
            }
        }
    }

    return loaded;
}

module.exports = function (bot) {
    bot.commands.clear();
    for (const { folder, command } of loadCommandFiles()) {
        // The folder decides who may use the command (see events/interaction_handler).
        command.folder = folder;
        bot.commands.set(command.data.name, command);
    }
};

module.exports.loadCommandFiles = loadCommandFiles;
