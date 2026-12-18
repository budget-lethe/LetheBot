const { time, TimestampStyles } = require('discord.js');

function describe(warn, index) {
    const when = warn.date ? ` (${time(new Date(warn.date), TimestampStyles.ShortDate)})` : '';
    const by = warn.moderatorId ? ` by <@${warn.moderatorId}>` : '';
    return `#${index + 1}: ${warn.reason}${by}${when}`;
}

module.exports = async function (interaction, db) {
    const target = interaction.options.getUser('target');
    const warnId = interaction.options.getInteger('warnid');
    const name = target.globalName || target.username;

    const warns = await db.getWarns(target.id);
    if (!warns.length) return interaction.reply(`${name} has no warns.`);

    if (warnId !== null) {
        if (warnId > warns.length) return interaction.reply(`Warn #${warnId} does not exist (${name} has ${warns.length}).`);
        return interaction.reply({ content: describe(warns[warnId - 1], warnId - 1), allowedMentions: { parse: [] } });
    }

    const list = warns.map(describe).join('\n');
    return interaction.reply({ content: `${name} has ${warns.length} ${warns.length === 1 ? 'warn' : 'warns'}:\n${list}`, allowedMentions: { parse: [] } });
};
