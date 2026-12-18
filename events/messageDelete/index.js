const { EmbedBuilder, Events } = require('discord.js');
const modlog = require('../../self_modules/modlog');

// Logs deleted messages (text and first attachment) to the log channel.
module.exports = function (bot) {
    bot.on(Events.MessageDelete, async message => {
        // Messages sent before the bot started are "partial": their author and content are unknown.
        if (message.partial || !message.author || message.author.bot || !message.guild) return;

        const embed = new EmbedBuilder()
            .setTitle(`Message deleted in #${message.channel.name}`)
            .setAuthor({ name: message.author.globalName || message.author.username, iconURL: message.author.displayAvatarURL() })
            .setFooter({ text: `User ID: ${message.author.id}` })
            .setTimestamp();

        if (message.content) embed.addFields({ name: 'Message:', value: message.content.slice(0, 1024) });
        if (message.attachments.size) embed.addFields({ name: 'Attachment:', value: message.attachments.first().name });

        await modlog.send(message.guild, { embeds: [embed] });
    });
};
