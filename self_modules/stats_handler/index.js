const { rollXP, applyXP, LUCKY_COIN_CHANCE } = require('./leveling');

// Called for every message: gives XP, handles level-ups and the rare bonus coin.
async function Init(message, db) {
    const userId = message.author.id;
    const user = await db.getUser(userId);

    if (!user) {
        await db.createUser(userId, rollXP());
        return;
    }

    const stats = applyXP(user, rollXP(Boolean(user.doubledrop)));

    const luckyCoin = Math.random() < LUCKY_COIN_CHANCE;
    if (luckyCoin) stats.currency += 1;

    await db.setStats(userId, stats);

    const name = message.author.globalName || message.author.username;
    if (stats.leveledUp) {
        await message.channel.send(`${name} leveled up to level ${stats.level} and gained ${stats.coinsEarned} ${stats.coinsEarned === 1 ? 'coin' : 'coins'}!`);
    }
    if (luckyCoin) {
        await message.channel.send(`Congrats ${name}, you found a bonus coin!`);
    }
}

module.exports = {
    Init,
};
