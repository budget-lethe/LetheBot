const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');

const bot = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Channel, Partials.Message, Partials.Reaction],
});

bot.commands = new Collection();

async function Init(token) {
    console.log('Initializing Bot Account...');
    await bot.login(token);
}

async function Unload() {
    console.log('Unloading...');
    await bot.destroy();
}

module.exports = {
    Init,
    Unload,
    bot,
};
