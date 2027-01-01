-- A user row is created only once the address is proven, so that nobody can occupy someone else's email.
CREATE TABLE pending_signups (
    email      citext      PRIMARY KEY CHECK (char_length(email) <= 254),
    -- The token itself is only in the mail, so that reading the table does not let anyone finish a signup.
    token_hash text        NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    sent_at    timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER pending_signups_set_timestamps
    BEFORE UPDATE ON pending_signups
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();
