const { Events, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');
const stats_handler = require('../../self_modules/stats_handler');

// Links that non-moderators are not allowed to post.
const forbiddenWords = ['discord.gg', 'discord.com/invite'];

module.exports = function (bot, db) {
    bot.on(Events.MessageCreate, async message => {
        if (message.author.bot || !message.inGuild()) return;

        const isMod = message.member?.permissions.has(PermissionFlagsBits.ManageMessages);
        if (!isMod && forbiddenWords.some(word => message.content.includes(word))) {
            await message.delete().catch(() => {});
            return;
        }

        if (config.xpIgnoredChannel && message.channel.name === config.xpIgnoredChannel) return;

        try {
            await stats_handler.Init(message, db);
        } catch (error) {
            console.error('Failed to update stats:', error);
        }
    });
};
