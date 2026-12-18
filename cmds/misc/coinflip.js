const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('coinflip')
        .setDescription('Flips a coin'),
    async execute(interaction) {
        const side = Math.random() < 0.5 ? 'heads' : 'tails';
        await interaction.reply(`I flipped the coin, it lands on ${side}.`);
    },
};
