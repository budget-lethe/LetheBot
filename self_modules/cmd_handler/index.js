const set_application_commands = require('./set_application_commands');
const register_rest_api = require('./register_rest_api');

function Init(bot, db) {
    set_application_commands(bot);
    register_rest_api();
}

module.exports = {
    Init,
    set_application_commands,
    register_rest_api,
};
