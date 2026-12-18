const { SlashCommandBuilder } = require('discord.js');
const modlog = require('../../self_modules/modlog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('editdata')
        .setDescription('Sets a user\'s level, XP and currency')
        .addUserOption(option => option
            .setName('target')
            .setDescription('The user to edit')
            .setRequired(true))
        .addIntegerOption(option => option
            .setName('level')
            .setDescription('New level')
            .setMinValue(1)
            .setRequired(true))
        .addIntegerOption(option => option
            .setName('xp')
            .setDescription('New XP')
            .setMinValue(0)
            .setRequired(true))
        .addIntegerOption(option => option
            .setName('currency')
            .setDescription('New currency')
            .setMinValue(0)
            .setRequired(true)),
    async execute(interaction, bot, db) {
        const target = interaction.options.getUser('target');
        const stats = {
            level: interaction.options.getInteger('level'),
            xp: interaction.options.getInteger('xp'),
            currency: interaction.options.getInteger('currency'),
        };
        const name = target.globalName || target.username;

        const before = await db.getUser(target.id);
        await db.setStats(target.id, stats);

        const old = before ? `Level: ${before.level} | XP: ${before.xp} | Currency: ${before.currency}` : 'no data';
        await modlog.send(interaction.guild, `Stats of ${name} edited by ${interaction.user.username}:\nBefore: ${old}\nAfter: Level: ${stats.level} | XP: ${stats.xp} | Currency: ${stats.currency}`);

        return interaction.reply(before ? `Edited ${name}'s data.` : `${name} had no data, so I created it.`);
    },
};
