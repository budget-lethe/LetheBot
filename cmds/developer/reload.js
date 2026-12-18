const { MessageFlags, SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('reload')
        .setDescription('Reloads the bot\'s commands and/or events without restarting it')
        .addSubcommand(sub => sub
            .setName('commands')
            .setDescription('Reloads the commands'))
        .addSubcommand(sub => sub
            .setName('events')
            .setDescription('Reloads the events'))
        .addSubcommand(sub => sub
            .setName('both')
            .setDescription('Reloads the commands and the events')),
    async execute(interaction, bot, db) {
        // Required here, not at the top, so this file picks up edits to the handlers too.
        const cmd_handler = require('../../self_modules/cmd_handler');
        const event_handler = require('../../self_modules/event_handler');
        const subCommand = interaction.options.getSubcommand();

        if (subCommand === 'commands' || subCommand === 'both') cmd_handler.Init(bot, db);
        if (subCommand === 'events' || subCommand === 'both') event_handler(bot, db);

        const what = { commands: 'Commands', events: 'Events', both: 'Commands and events' }[subCommand];
        return interaction.reply({ content: `${what} reloaded!`, flags: MessageFlags.Ephemeral });
    },
};
