const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('Shows the most active members')
        .addIntegerOption(option => option
            .setName('size')
            .setDescription('How many members to show (default: 10)')
            .setMinValue(1)
            .setMaxValue(25)
            .setRequired(false)),
    async execute(interaction, bot, db) {
        const size = interaction.options.getInteger('size') || 10;
        const rows = await db.topUsers(size);
        if (!rows.length) return interaction.reply('No one has gained XP yet.');

        await interaction.deferReply(); // fetching member names can take a moment

        const fields = [];
        for (const [index, row] of rows.entries()) {
            const member = await interaction.guild.members.fetch(row.userID).catch(() => null);
            const name = member ? (member.user.globalName || member.user.username) : 'Unknown user';
            fields.push({ name: `#${index + 1} ${name}`, value: `Level ${row.level}, ${row.xp} XP` });
        }

        const embed = new EmbedBuilder()
            .setTitle('Server Leaderboard')
            .setThumbnail(interaction.guild.iconURL())
            .addFields(fields);

        return interaction.editReply({ embeds: [embed] });
    },
};
