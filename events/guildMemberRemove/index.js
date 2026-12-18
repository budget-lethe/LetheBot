const { EmbedBuilder, Events } = require('discord.js');
const modlog = require('../../self_modules/modlog');

// When a member leaves: log it, along with their stats, and delete their row.
module.exports = function (bot, db) {
    bot.on(Events.GuildMemberRemove, async member => {
        const embed = new EmbedBuilder().setDescription(`${member.toString()} left the server`);

        try {
            const user = await db.getUser(member.id);
            if (user) {
                embed.addFields({ name: 'Stats removed', value: `Level: ${user.level}\nXP: ${user.xp}\nCurrency: ${user.currency}` });
                await db.deleteUser(member.id);
            }
        } catch (error) {
            console.error('Failed to remove stats of a member who left:', error);
        }

        await modlog.send(member.guild, { embeds: [embed] });
    });
};
