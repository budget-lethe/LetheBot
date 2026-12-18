const modlog = require('../../../../self_modules/modlog');

module.exports = async function (interaction, db) {
    const target = interaction.options.getUser('target');
    const warnId = interaction.options.getInteger('warnid');
    const name = target.globalName || target.username;

    const warns = await db.getWarns(target.id);
    if (!warns.length) return interaction.reply(`${name} has no warns.`);
    if (warnId > warns.length) return interaction.reply(`Warn #${warnId} does not exist (${name} has ${warns.length}).`);

    const [removed] = warns.splice(warnId - 1, 1);
    await db.setWarns(target.id, warns);

    await modlog.send(interaction.guild, `${interaction.user.username} removed warn #${warnId} of ${name} ("${removed.reason}").\nTotal warns: ${warns.length}`);
    return interaction.reply(`Removed ${name}'s warn #${warnId}.`);
};
