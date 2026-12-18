const { SlashCommandBuilder } = require('discord.js');
const path = require('path');
const fs = require('fs');

const warnPath = path.join(__dirname, './sub-commands/warn');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warn options')
        .addSubcommand(sub => sub
            .setName('add')
            .setDescription('Adds a warn to a user')
            .addUserOption(option => option
                .setName('target')
                .setDescription('The person to warn')
                .setRequired(true))
            .addStringOption(option => option
                .setName('reason')
                .setDescription('Why they are warned')
                .setRequired(false)))
        .addSubcommand(sub => sub
            .setName('remove')
            .setDescription('Removes one of a user\'s warns')
            .addUserOption(option => option
                .setName('target')
                .setDescription('The person whose warn to remove')
                .setRequired(true))
            .addIntegerOption(option => option
                .setName('warnid')
                .setDescription('Which warn to remove (see /warn check)')
                .setMinValue(1)
                .setRequired(true)))
        .addSubcommand(sub => sub
            .setName('clear')
            .setDescription('Clears all of a user\'s warns')
            .addUserOption(option => option
                .setName('target')
                .setDescription('The person whose warns to clear')
                .setRequired(true)))
        .addSubcommand(sub => sub
            .setName('check')
            .setDescription('Lists a user\'s warns')
            .addUserOption(option => option
                .setName('target')
                .setDescription('The person to check')
                .setRequired(true))
            .addIntegerOption(option => option
                .setName('warnid')
                .setDescription('Show only this warn')
                .setMinValue(1)
                .setRequired(false))),
    async execute(interaction, bot, db) {
        // Each subcommand lives in its own file; clear the cache so /reload picks up edits.
        for (const file of fs.readdirSync(warnPath)) {
            delete require.cache[require.resolve(path.join(warnPath, file))];
        }

        const handlers = {
            add: './sub-commands/warn/addwarn',
            remove: './sub-commands/warn/removewarn',
            clear: './sub-commands/warn/clearwarns',
            check: './sub-commands/warn/checkwarn',
        };

        const subcommand = interaction.options.getSubcommand();
        return require(handlers[subcommand])(interaction, db);
    },
};
