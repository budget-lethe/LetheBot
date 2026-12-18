const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('currency')
        .setDescription('Shows how many coins someone has')
        .addUserOption(option => option
            .setName('target')
            .setDescription('The person to check (default: you)')
            .setRequired(false)),
    async execute(interaction, bot, db) {
        const target = interaction.options.getUser('target') || interaction.user;
        const user = await db.getUser(target.id);
        if (!user) return interaction.reply('This person has no data in the record.');

        const name = target.globalName || target.username;
        return interaction.reply(`${name} has ${user.currency} ${user.currency === 1 ? 'coin' : 'coins'}.`);
    },
};
