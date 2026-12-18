const { REST, Routes } = require('discord.js');
const config = require('../../../config');
const { loadCommandFiles } = require('../set_application_commands');

// Registers the slash commands with Discord for the development guild.
module.exports = async function () {
    try {
        const commands = loadCommandFiles().map(({ command }) => command.data.toJSON());
        const rest = new REST().setToken(config.discord.token);

        console.log(`Started refreshing ${commands.length} application (/) commands.`);

        await rest.put(
            Routes.applicationGuildCommands(config.discord.clientId, config.discord.guildId),
            { body: commands },
        );

        console.log('Successfully reloaded application (/) commands.');
    } catch (error) {
        console.error(error);
    }
};
