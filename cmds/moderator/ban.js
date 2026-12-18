const { EmbedBuilder, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const modlog = require('../../self_modules/modlog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bans a member from the server')
        .addUserOption(option => option
            .setName('member')
            .setDescription('The member to ban')
            .setRequired(true))
        .addStringOption(option => option
            .setName('reason')
            .setDescription('Why they are banned')
            .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
    async execute(interaction) {
        if (!interaction.memberPermissions.has(PermissionFlagsBits.BanMembers)) {
            return interaction.reply({ content: 'You need the Ban Members permission to do this.', flags: MessageFlags.Ephemeral });
        }

        const guild = interaction.guild;
        const target = interaction.options.getUser('member');
        const reason = interaction.options.getString('reason') || 'No reason provided';
        const member = await guild.members.fetch(target.id).catch(() => null);

        if (member && !member.bannable) {
            return interaction.reply({ content: 'I can\'t ban this member (their role is higher than mine).', flags: MessageFlags.Ephemeral });
        }

        // Try to tell them first; a closed DM must not stop the ban.
        await target.send(`You were banned from ${guild.name}. Reason: ${reason}`).catch(() => {});
        await guild.members.ban(target.id, { reason });

        const embed = new EmbedBuilder()
            .setTitle(`${guild.name} Modlogs`)
            .setThumbnail(guild.iconURL())
            .addFields(
                { name: 'Moderation:', value: 'Ban', inline: true },
                { name: 'Banned member:', value: target.username, inline: true },
                { name: 'Moderator:', value: interaction.user.username, inline: true },
                { name: 'Reason:', value: reason },
            )
            .setTimestamp();
        await modlog.send(guild, { embeds: [embed] });

        return interaction.reply({ content: `Banned ${target.username}.`, flags: MessageFlags.Ephemeral });
    },
};
