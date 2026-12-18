const { SlashCommandBuilder } = require('discord.js');
const { coinsBetween } = require('../../self_modules/stats_handler/leveling');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('coincalculator')
        .setDescription('Shows how many coins someone would get by leveling up to a level')
        .addIntegerOption(option => option
            .setName('level')
            .setDescription('The level to reach')
            .setMinValue(1)
            .setMaxValue(1000)
            .setRequired(true))
        .addUserOption(option => option
            .setName('target')
            .setDescription('The person to check (default: you)')
            .setRequired(false)),
    async execute(interaction, bot, db) {
        const goal = interaction.options.getInteger('level');
        const target = interaction.options.getUser('target') || interaction.user;
        const user = await db.getUser(target.id);
        if (!user) return interaction.reply('This person has no data in the record.');
        if (user.level >= goal) return interaction.reply('This person is already at this level (or higher).');

        const coins = coinsBetween(user.level, goal);
        const name = target.globalName || target.username;
        return interaction.reply(`${name} would get ${coins} ${coins === 1 ? 'coin' : 'coins'} by leveling up from level ${user.level} to level ${goal}.`);
    },
};
