const { Events, MessageFlags, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

// Who may use a command depends on the folder it lives in:
//   cmds/developer -> only DEVELOPER_ID
//   cmds/moderator -> members with Kick Members, or MODERATOR_ROLE_ID
//   anything else  -> everyone, but only in BOT_CHANNEL (if set)
function denyReason(interaction, command) {
    if (command.folder === 'developer') {
        if (interaction.user.id !== config.developerId) return 'This command is only available to the developer.';
    } else if (command.folder === 'moderator') {
        const isMod = interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers)
            || (config.moderatorRoleId && interaction.member?.roles.cache.has(config.moderatorRoleId));
        if (!isMod) return 'You are not a moderator, so you can\'t use this command.';
    } else if (config.botChannel && interaction.channel?.name !== config.botChannel) {
        return `Please use the #${config.botChannel} channel.`;
    }
    return null;
}

module.exports = function (bot, db) {
    bot.on(Events.InteractionCreate, async interaction => {
        if (!interaction.isChatInputCommand()) return;

        const command = interaction.client.commands.get(interaction.commandName);
        if (!command) {
            console.error(`No command matching ${interaction.commandName} was found.`);
            return;
        }

        const reason = denyReason(interaction, command);
        if (reason) {
            await interaction.reply({ content: reason, flags: MessageFlags.Ephemeral });
            return;
        }

        try {
            await command.execute(interaction, bot, db);
        } catch (error) {
            console.error(error);
            const reply = { content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral };
            if (interaction.replied || interaction.deferred) await interaction.followUp(reply);
            else await interaction.reply(reply);
        }
    });
};
