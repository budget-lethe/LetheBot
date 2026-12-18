const db_handler = require('./db_handler');
const cmd_handler = require('./cmd_handler');
const event_handler = require('./event_handler');

function Init(bot, db) {
    cmd_handler.Init(bot, db);
    event_handler(bot, db);
}

module.exports = {
    db_handler,
    cmd_handler,
    event_handler,
    Init,
};
