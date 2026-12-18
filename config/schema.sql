CREATE DATABASE IF NOT EXISTS lethebot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lethebot;

-- One row per member. Rows are created on a member's first message
-- (or by /editdata and /warn add) and deleted when the member leaves.
CREATE TABLE IF NOT EXISTS members (
    userID     VARCHAR(20)  NOT NULL PRIMARY KEY,  -- Discord snowflake
    xp         INT          NOT NULL DEFAULT 0,
    level      INT          NOT NULL DEFAULT 1,
    currency   INT          NOT NULL DEFAULT 0,
    doubledrop TINYINT(1)   NOT NULL DEFAULT 0,    -- 1 = double XP from messages
    warns      TEXT         NULL                   -- JSON array of {reason, moderatorId, date}
);
