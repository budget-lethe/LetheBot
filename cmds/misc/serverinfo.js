const { ChannelType, EmbedBuilder, SlashCommandBuilder, time, TimestampStyles } = require('discord.js');

const block = text => '```' + text + '```';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Shows information about the server'),
    async execute(interaction) {
        const guild = interaction.guild;
        await guild.members.fetch(); // make sure the member counts are complete

        const channels = guild.channels.cache;
        const countType = type => channels.filter(channel => channel.type === type).size;
        const members = guild.members.cache;
        const bots = members.filter(member => member.user.bot).size;
        const emojis = guild.emojis.cache;
        const roles = guild.roles.cache.filter(role => !role.managed && role.id !== guild.id).map(role => role.name);
        const owner = await guild.fetchOwner();

        const embed = new EmbedBuilder()
            .setTitle('Server Information')
            .setThumbnail(guild.iconURL())
            .addFields(
                { name: 'Server name', value: block(guild.name), inline: true },
                { name: 'Server owner', value: block(owner.user.username), inline: true },
                { name: 'Server ID', value: block(guild.id), inline: true },
                { name: `Members [ ${members.size} ]`, value: block(`Members: ${members.size - bots} | Bots: ${bots}`) },
                {
                    name: `Categories and channels [ ${channels.size} ]`,
                    value: block(`Categories: ${countType(ChannelType.GuildCategory)} | Text: ${countType(ChannelType.GuildText)} | Voice: ${countType(ChannelType.GuildVoice)} | Announcement: ${countType(ChannelType.GuildAnnouncement)} | Stage: ${countType(ChannelType.GuildStageVoice)}`),
                },
                { name: `Emojis [ ${emojis.size} ]`, value: block(`Normal: ${emojis.filter(e => !e.animated).size} | Animated: ${emojis.filter(e => e.animated).size}`) },
                { name: 'Boost level', value: block(String(guild.premiumTier)), inline: true },
                { name: 'Boosts', value: block(String(guild.premiumSubscriptionCount ?? 0)), inline: true },
                { name: `Roles [ ${roles.length} ] (up to 15 shown)`, value: block(roles.slice(0, 15).join(', ') || 'none') },
                { name: 'Created', value: `${time(guild.createdAt, TimestampStyles.LongDateTime)} (${time(guild.createdAt, TimestampStyles.RelativeTime)})` },
            );

        await interaction.reply({ embeds: [embed] });
    },
};
