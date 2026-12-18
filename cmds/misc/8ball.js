const { SlashCommandBuilder } = require('discord.js');

const answers = [
    'Absolutely.', 'Absolutely not.', 'It is true.', 'Impossible.', 'Of course.',
    'I do not think so.', 'It is not true.', 'I am very undoubtful of that.',
    'I am very doubtful of that.', 'Sources point to no.', 'Theories prove it.',
    'Reply hazy, try again.', 'Ask again later.', 'Better not tell you now.',
    'Cannot predict now.', 'Concentrate and ask again.',
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('8ball')
        .setDescription('Answers a question with a magic answer')
        .addStringOption(option => option
            .setName('question')
            .setDescription('The question to ask the 8ball')
            .setRequired(true)),
    async execute(interaction) {
        const question = interaction.options.getString('question');
        const answer = answers[Math.floor(Math.random() * answers.length)];
        await interaction.reply(`Question: ${question}\n:8ball: ${answer}`);
    },
};
