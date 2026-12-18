const test = require('node:test');
const assert = require('node:assert/strict');
const leveling = require('../self_modules/stats_handler/leveling');

test('xpToNextLevel is 150 per level', () => {
    assert.equal(leveling.xpToNextLevel(1), 150);
    assert.equal(leveling.xpToNextLevel(10), 1500);
});

test('coinsForLevel gives 1 below level 10 and 3 from level 10', () => {
    assert.equal(leveling.coinsForLevel(9), 1);
    assert.equal(leveling.coinsForLevel(10), 3);
});

test('coinsBetween counts every level reached', () => {
    assert.equal(leveling.coinsBetween(1, 2), 1);
    assert.equal(leveling.coinsBetween(8, 11), 1 + 3 + 3); // levels 9, 10, 11
    assert.equal(leveling.coinsBetween(5, 5), 0);
});

test('rollXP stays in 2-4, or 4-8 with double drop', () => {
    assert.equal(leveling.rollXP(false, () => 0), 2);
    assert.equal(leveling.rollXP(false, () => 0.999), 4);
    assert.equal(leveling.rollXP(true, () => 0), 4);
    assert.equal(leveling.rollXP(true, () => 0.999), 8);
});

test('applyXP without a level-up only adds XP', () => {
    const result = leveling.applyXP({ xp: 10, level: 1, currency: 5 }, 3);
    assert.deepEqual(result, { xp: 13, level: 1, currency: 5, leveledUp: false, coinsEarned: 0 });
});

test('applyXP levels up and carries the extra XP over', () => {
    const result = leveling.applyXP({ xp: 148, level: 1, currency: 0 }, 4);
    assert.deepEqual(result, { xp: 2, level: 2, currency: 1, leveledUp: true, coinsEarned: 1 });
});

test('applyXP handles several level-ups at once', () => {
    // level 9 needs 1350, level 10 needs 1500
    const result = leveling.applyXP({ xp: 0, level: 9, currency: 0 }, 1350 + 1500 + 7);
    assert.equal(result.level, 11);
    assert.equal(result.xp, 7);
    assert.equal(result.coinsEarned, 3 + 3);
});
