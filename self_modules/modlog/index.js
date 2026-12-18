const config = require('../../config');

// Sends a message (text or { embeds }) to the moderation log channel, if one is configured.
async function send(guild, payload) {
    if (!config.logChannelId || !guild) return;
    try {
        const channel = await guild.channels.fetch(config.logChannelId);
        if (channel && channel.isTextBased()) await channel.send(payload);
    } catch (error) {
        console.error('Could not send to the log channel:', error.message);
    }
}

module.exports = {
    send,
};
