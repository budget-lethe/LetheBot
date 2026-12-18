const { EmbedBuilder, MessageFlags, SlashCommandBuilder } = require('discord.js');
const modlog = require('../../self_modules/modlog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Deletes the most recent messages in this channel')
        .addIntegerOption(option => option
            .setName('number')
            .setDescription('How many messages to delete (1-100)')
            .setMinValue(1)
            .setMaxValue(100)
            .setRequired(true)),
    async execute(interaction) {
        const number = interaction.options.getInteger('number');

        // `true` skips messages older than 14 days, which Discord does not allow bulk-deleting.
        const deleted = await interaction.channel.bulkDelete(number, true);

        const embed = new EmbedBuilder()
            .setAuthor({ name: `${interaction.guild.name} Modlogs`, iconURL: interaction.guild.iconURL() })
            .addFields(
                { name: 'Moderation:', value: 'Purge' },
                { name: 'Channel:', value: interaction.channel.toString() },
                { name: 'Messages deleted:', value: String(deleted.size) },
                { name: 'Moderator:', value: interaction.user.username },
            )
            .setTimestamp();
        await modlog.send(interaction.guild, { embeds: [embed] });

        const skipped = number - deleted.size;
        const note = skipped > 0 ? ` (${skipped} skipped: older than 14 days or not there)` : '';
        return interaction.reply({ content: `Deleted ${deleted.size} messages${note}.`, flags: MessageFlags.Ephemeral });
    },
};
