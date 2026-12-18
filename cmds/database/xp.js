const { SlashCommandBuilder } = require('discord.js');
const { xpToNextLevel } = require('../../self_modules/stats_handler/leveling');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('xp')
        .setDescription('Shows someone\'s level and XP')
        .addUserOption(option => option
            .setName('target')
            .setDescription('The person to check (default: you)')
            .setRequired(false)),
    async execute(interaction, bot, db) {
        const target = interaction.options.getUser('target') || interaction.user;
        const user = await db.getUser(target.id);
        if (!user) return interaction.reply('This person has no data in the record.');

        const name = target.globalName || target.username;
        const needed = xpToNextLevel(user.level) - user.xp;
        return interaction.reply(`${name} is level ${user.level} with ${user.xp} XP, and needs ${needed} more XP to level up.`);
    },
};
