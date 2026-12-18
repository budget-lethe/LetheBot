const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');

const sections = {
    misc: 'General',
    database: 'Levels & currency',
    moderator: 'Moderation',
    developer: 'Developer',
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Lists the bot\'s commands'),
    async execute(interaction, bot) {
        const embed = new EmbedBuilder().setTitle('Commands');

        for (const [folder, title] of Object.entries(sections)) {
            const lines = bot.commands
                .filter(command => command.folder === folder)
                .map(command => `\`/${command.data.name}\` ${command.data.description}`);
            if (lines.length) embed.addFields({ name: title, value: lines.join('\n') });
        }

        await interaction.reply({ embeds: [embed] });
    },
};
