const { EmbedBuilder, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const modlog = require('../../self_modules/modlog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kicks a member from the server')
        .addUserOption(option => option
            .setName('member')
            .setDescription('The member to kick')
            .setRequired(true))
        .addStringOption(option => option
            .setName('reason')
            .setDescription('Why they are kicked')
            .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
    async execute(interaction) {
        const guild = interaction.guild;
        const target = interaction.options.getUser('member');
        const reason = interaction.options.getString('reason') || 'No reason provided';
        const member = await guild.members.fetch(target.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: 'That user is not in this server.', flags: MessageFlags.Ephemeral });
        }
        if (!member.kickable) {
            return interaction.reply({ content: 'I can\'t kick this member (their role is higher than mine).', flags: MessageFlags.Ephemeral });
        }

        // Try to tell them first; a closed DM must not stop the kick.
        await target.send(`You were kicked from ${guild.name}. Reason: ${reason}`).catch(() => {});
        await member.kick(reason);

        const embed = new EmbedBuilder()
            .setTitle(`${guild.name} Modlogs`)
            .setThumbnail(guild.iconURL())
            .addFields(
                { name: 'Moderation:', value: 'Kick', inline: true },
                { name: 'Kicked member:', value: target.username, inline: true },
                { name: 'Moderator:', value: interaction.user.username, inline: true },
                { name: 'Reason:', value: reason },
            )
            .setTimestamp();
        await modlog.send(guild, { embeds: [embed] });

        return interaction.reply({ content: `Kicked ${target.username}.`, flags: MessageFlags.Ephemeral });
    },
};
