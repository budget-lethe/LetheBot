// Leveling rules. Pure functions, so they can be unit tested without Discord or a database.

const XP_PER_LEVEL = 150;           // level N needs N * 150 XP to reach N + 1
const LUCKY_COIN_CHANCE = 0.11 / 150; // chance per message of a bonus coin

function xpToNextLevel(level) {
    return level * XP_PER_LEVEL;
}

function coinsForLevel(level) {
    return level < 10 ? 1 : 3;
}

// Coins earned by leveling up from `from` to `to`.
function coinsBetween(from, to) {
    let coins = 0;
    for (let level = from + 1; level <= to; level++) coins += coinsForLevel(level);
    return coins;
}

// XP for one message: 2-4, or 4-8 with double drop.
function rollXP(doubleDrop = false, random = Math.random) {
    const min = doubleDrop ? 4 : 2;
    const max = doubleDrop ? 8 : 4;
    return Math.floor(random() * (max - min + 1)) + min;
}

// Adds XP and applies any level-ups. Returns the new stats and how many coins were earned.
function applyXP({ xp, level, currency }, gained) {
    let newXP = xp + gained;
    let newLevel = level;
    let earned = 0;

    while (newXP >= xpToNextLevel(newLevel)) {
        newXP -= xpToNextLevel(newLevel);
        newLevel += 1;
        earned += coinsForLevel(newLevel);
    }

    return {
        xp: newXP,
        level: newLevel,
        currency: currency + earned,
        leveledUp: newLevel > level,
        coinsEarned: earned,
    };
}

module.exports = {
    XP_PER_LEVEL,
    LUCKY_COIN_CHANCE,
    xpToNextLevel,
    coinsForLevel,
    coinsBetween,
    rollXP,
    applyXP,
};
