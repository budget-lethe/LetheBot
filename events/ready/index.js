const { ActivityType, Events } = require('discord.js');

module.exports = function (bot) {
    bot.once(Events.ClientReady, client => {
        console.log(`${client.user.username} logged in`);
        client.user.setActivity('/help', { type: ActivityType.Listening });
    });
};
