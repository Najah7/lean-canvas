CREATE EXTENSION IF NOT EXISTS citext;

-- PostgreSQL has no ON UPDATE clause, and relying on each query to set updated_at is easy to forget.
-- created_at is restored so that no query can rewrite it.
CREATE FUNCTION set_timestamps() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.created_at = OLD.created_at;
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TABLE users (
    id            text        PRIMARY KEY,
    email         citext      NOT NULL UNIQUE CHECK (char_length(email) <= 254),
    password_hash text        NOT NULL,
    display_name  text        NOT NULL CHECK (char_length(display_name) <= 50),
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
    id         text        PRIMARY KEY,
    user_id    text        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- PostgreSQL does not index foreign keys, and cascading deletes would scan the whole table.
CREATE INDEX sessions_user_id_idx ON sessions (user_id);

CREATE TRIGGER users_set_timestamps
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

CREATE TRIGGER sessions_set_timestamps
    BEFORE UPDATE ON sessions
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();
