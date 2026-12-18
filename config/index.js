// All settings come from environment variables (see .env.example).
// Start the bot with `npm start`, which loads .env through `node --env-file`.

const env = process.env;

const table = env.DB_TABLE || 'members';
if (!/^\w+$/.test(table)) {
    throw new Error(`DB_TABLE must contain only letters, digits and underscores (got "${table}")`);
}

module.exports = {
    discord: {
        token: env.DISCORD_TOKEN,
        clientId: env.CLIENT_ID,
        guildId: env.GUILD_ID,
    },
    // Users and roles with extra permissions.
    developerId: env.DEVELOPER_ID,
    moderatorRoleId: env.MODERATOR_ROLE_ID || null,
    // Channel that receives moderation logs (bans, warns, deleted messages, ...).
    logChannelId: env.LOG_CHANNEL_ID || null,
    // Non-moderator commands only work in this channel. Empty = any channel.
    botChannel: env.BOT_CHANNEL || '',
    // Messages in this channel do not give XP.
    xpIgnoredChannel: env.XP_IGNORED_CHANNEL || '',
    db: {
        host: env.DB_HOST || 'localhost',
        port: Number(env.DB_PORT) || 3306,
        user: env.DB_USER || 'root',
        password: env.DB_PASSWORD || '',
        database: env.DB_NAME || 'lethebot',
        table,
    },
};

module.exports.required = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID', 'DEVELOPER_ID'];
