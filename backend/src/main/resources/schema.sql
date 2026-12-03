-- Executed at every startup (spring.sql.init.mode=always).
-- Keep every statement idempotent: IF NOT EXISTS, INSERT OR IGNORE, etc.

CREATE TABLE IF NOT EXISTS cards (
    id          INTEGER PRIMARY KEY,
    name        TEXT    NOT NULL,
    attack      INTEGER NOT NULL DEFAULT 0 CHECK (attack >= 0),
    hit_points  INTEGER NOT NULL DEFAULT 0 CHECK (hit_points >= 0),
    rarity      INTEGER NOT NULL DEFAULT 1 CHECK (rarity >= 0),
    exclusive   INTEGER NOT NULL DEFAULT 1 CHECK (exclusive IN (0, 1)),
    image_url   TEXT,
    description TEXT    NOT NULL DEFAULT ''
);
