const modlog = require('../../../../self_modules/modlog');

module.exports = async function (interaction, db) {
    const target = interaction.options.getUser('target');
    const name = target.globalName || target.username;

    const warns = await db.getWarns(target.id);
    if (!warns.length) return interaction.reply(`${name} has no warns.`);

    await db.setWarns(target.id, []);

    await modlog.send(interaction.guild, `${interaction.user.username} cleared all ${warns.length} warns of ${name}.`);
    return interaction.reply(`Cleared ${name}'s warns.`);
};
