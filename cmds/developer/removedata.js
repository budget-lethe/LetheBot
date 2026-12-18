const { SlashCommandBuilder } = require('discord.js');
const modlog = require('../../self_modules/modlog');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removedata')
        .setDescription('Deletes a user\'s data')
        .addUserOption(option => option
            .setName('target')
            .setDescription('The user whose data to delete')
            .setRequired(true)),
    async execute(interaction, bot, db) {
        const target = interaction.options.getUser('target');
        const user = await db.getUser(target.id);
        if (!user) return interaction.reply('This user has no data, so I did nothing.');

        await db.deleteUser(target.id);

        const name = target.globalName || target.username;
        await modlog.send(interaction.guild, `Data of ${name} removed by ${interaction.user.username}:\nLevel: ${user.level} | XP: ${user.xp} | Currency: ${user.currency}`);
        return interaction.reply(`Removed ${name}'s data.`);
    },
};
