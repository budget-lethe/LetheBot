# LetheBot

A Discord bot for a community server: slash commands for moderation, plus a leveling and
currency system stored in MySQL. Built on [discord.js](https://discord.js.org) v14.

## Features

**Leveling and currency**
- Every message gives 2-4 XP (4-8 for members with double drop). Level *N* needs *N* × 150 XP.
- Leveling up gives coins (1 per level, 3 from level 10), and messages have a small chance of a bonus coin.
- `/xp`, `/currency`, `/coincalculator` and `/leaderboard` read the stats.

**Moderation**
- `/ban`, `/kick`, `/purge`, and `/warn add | remove | clear | check`.
- Deleted messages, moderation actions and members leaving are logged to a log channel.
- Invite links from non-moderators are deleted.
- Reaction roles: react to a configured message to get a role.

**Other**
- `/help`, `/serverinfo`, `/8ball`, `/coinflip`.
- `/reload` reloads commands and events without restarting the bot (developer only).

### Permissions

Which folder a command lives in decides who can use it:

| Folder | Who can use it |
|---|---|
| `cmds/developer` | Only the user in `DEVELOPER_ID` |
| `cmds/moderator` | Members with **Kick Members**, or the role in `MODERATOR_ROLE_ID` |
| everything else | Everyone, in the `BOT_CHANNEL` channel (any channel if empty) |

## Setup

Requirements: Node.js 20.6 or newer, and MySQL or MariaDB.

1. Create an application and bot at the [Discord Developer Portal](https://discord.com/developers/applications).
   Under **Bot**, enable the **Server Members** and **Message Content** intents.
   Invite it with the `bot` and `applications.commands` scopes.
2. Create the database:
   ```sh
   mysql -u root -p < config/schema.sql
   ```
3. Configure and start:
   ```sh
   npm install
   cp .env.example .env    # then fill it in
   npm start
   ```
   Slash commands are registered in the `GUILD_ID` server on every start.
4. Optional, reaction roles: copy `config/reaction-roles.example.json` to `config/reaction-roles.json`
   and fill in the message, emoji and role IDs.

## How it works

```
app.js                      checks settings, connects to the database, loads everything, logs in
source/                     the discord.js client
config/                     settings from .env, database schema, reaction role example
cmds/<folder>/<name>.js     one file per slash command ({ data, execute })
events/<name>/index.js      one folder per event listener
self_modules/
  cmd_handler/              loads cmds/ and registers the slash commands with Discord
  event_handler/            loads events/ (and unloads them on /reload)
  db_handler/               MySQL pool and queries (all values passed as parameters)
  stats_handler/            XP, levels and coins (leveling.js holds the pure rules)
  modlog/                   sends to the log channel
test/                       unit tests and a database test
```

Commands and events are loaded from the filesystem, so adding a command means adding a file.
Loading bypasses the `require` cache, which is what lets `/reload` apply edits live.

## Tests

```sh
npm test
```

- `leveling.test.js` checks the XP, level and coin rules.
- `commands.test.js` builds every slash command definition, which runs discord.js's validation.
- `db.test.js` runs the database layer against a real server, and is skipped when none is reachable.
  It creates and drops its own database, so the name must contain `test`:

  | Variable | Default |
  |---|---|
  | `TEST_DB_HOST` | `127.0.0.1` |
  | `TEST_DB_PORT` | `3306` |
  | `TEST_DB_USER` | `root` |
  | `TEST_DB_PASSWORD` | (empty) |
  | `TEST_DB_NAME` | `lethebot_test` |

## License

[MIT](LICENSE)
