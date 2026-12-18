const modlog = require('../../../../self_modules/modlog');

module.exports = async function (interaction, db) {
    const target = interaction.options.getUser('target');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    const warns = await db.getWarns(target.id);
    warns.push({ reason, moderatorId: interaction.user.id, date: new Date().toISOString() });
    await db.setWarns(target.id, warns);

    const name = target.globalName || target.username;
    await modlog.send(interaction.guild, `${interaction.user.username} warned ${name}.\nReason: ${reason}\nTotal warns: ${warns.length}`);
    return interaction.reply(`Warned ${name} for: ${reason} (warn #${warns.length})`);
};
