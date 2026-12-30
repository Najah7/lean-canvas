CREATE TABLE ratelimits (
    method         text        NOT NULL,
    -- The route without /api/v1, with its parameters unfilled, such as "/canvases/{canvasID}".
    path           text        NOT NULL,
    window_seconds integer     NOT NULL CHECK (window_seconds > 0),
    max_requests   integer     NOT NULL CHECK (max_requests > 0),
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (method, path)
);

CREATE TABLE ratelimit_buckets (
    user_id       text        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    method        text        NOT NULL,
    path          text        NOT NULL,
    request_count integer     NOT NULL CHECK (request_count >= 0),
    -- The end of the window request_count belongs to. After it, the count no longer limits anything.
    expire_at     timestamptz NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, method, path),
    FOREIGN KEY (method, path) REFERENCES ratelimits (method, path) ON DELETE CASCADE
);

-- For the endpoints that are called without a user, such as signing up.
CREATE TABLE ratelimit_ip_buckets (
    ip_address    text        NOT NULL,
    method        text        NOT NULL,
    path          text        NOT NULL,
    request_count integer     NOT NULL CHECK (request_count >= 0),
    expire_at     timestamptz NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (ip_address, method, path),
    FOREIGN KEY (method, path) REFERENCES ratelimits (method, path) ON DELETE CASCADE
);

CREATE TRIGGER ratelimits_set_timestamps
    BEFORE UPDATE ON ratelimits
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

CREATE TRIGGER ratelimit_buckets_set_timestamps
    BEFORE UPDATE ON ratelimit_buckets
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

CREATE TRIGGER ratelimit_ip_buckets_set_timestamps
    BEFORE UPDATE ON ratelimit_ip_buckets
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

-- The methods and paths must match the ones of the routes. These endpoints add rows.
INSERT INTO ratelimits (method, path, window_seconds, max_requests)
VALUES
    ('POST', '/signup', 300, 10),
    ('POST', '/login', 300, 10),
    ('POST', '/canvases', 300, 10),
    ('PATCH', '/canvases/{canvasID}', 300, 30),
    ('POST', '/canvases/{canvasID}/revisions/{revisionID}:revert', 300, 10);
