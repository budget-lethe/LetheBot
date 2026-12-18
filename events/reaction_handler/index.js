const { Events } = require('discord.js');
const fs = require('fs');
const path = require('path');

// Reaction roles: reacting to a configured message with a configured emoji gives a role,
// removing the reaction takes it away. Rules live in config/reaction-roles.json
// (see config/reaction-roles.example.json). The file is re-read on /reload.
const rulesPath = path.join(__dirname, '../../config/reaction-roles.json');

function loadRules() {
    if (!fs.existsSync(rulesPath)) return [];
    try {
        return JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
    } catch (error) {
        console.error('config/reaction-roles.json is not valid JSON:', error.message);
        return [];
    }
}

function findRule(rules, reaction) {
    const emoji = reaction.emoji.id || reaction.emoji.name;
    return rules.find(rule => rule.messageId === reaction.message.id && rule.emoji === emoji);
}

module.exports = function (bot) {
    const rules = loadRules();
    if (!rules.length) return;

    async function handle(reaction, user, add) {
        if (user.bot) return;
        if (reaction.partial) {
            try {
                await reaction.fetch(); // reactions on uncached messages arrive incomplete
            } catch (error) {
                console.error('Fetching reaction failed:', error);
                return;
            }
        }

        const rule = findRule(rules, reaction);
        if (!rule || !reaction.message.guild) return;

        try {
            const member = await reaction.message.guild.members.fetch(user.id);
            if (add) await member.roles.add(rule.roleId);
            else await member.roles.remove(rule.roleId);
        } catch (error) {
            console.error('Failed to update reaction role:', error.message);
        }
    }

    bot.on(Events.MessageReactionAdd, (reaction, user) => handle(reaction, user, true));
    bot.on(Events.MessageReactionRemove, (reaction, user) => handle(reaction, user, false));
};
