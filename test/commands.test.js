const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCommandFiles } = require('../self_modules/cmd_handler/set_application_commands');

// Building the JSON runs discord.js's validation of names, descriptions and options,
// so this catches broken slash command definitions without connecting to Discord.
test('every command has a valid, unique slash command definition', () => {
    const loaded = loadCommandFiles();
    assert.ok(loaded.length > 0);

    const names = new Set();
    for (const { folder, command } of loaded) {
        const json = command.data.toJSON();
        assert.match(json.name, /^[\w-]{1,32}$/, `${folder}/${json.name}`);
        assert.ok(json.description.length <= 100, `${json.name}: description too long`);
        assert.ok(!names.has(json.name), `duplicate command name: ${json.name}`);
        names.add(json.name);
        assert.equal(typeof command.execute, 'function');
    }
});
