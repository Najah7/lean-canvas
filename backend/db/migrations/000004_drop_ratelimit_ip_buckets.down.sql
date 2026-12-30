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

CREATE TRIGGER ratelimit_ip_buckets_set_timestamps
    BEFORE UPDATE ON ratelimit_ip_buckets
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

INSERT INTO ratelimits (method, path, window_seconds, max_requests)
VALUES
    ('POST', '/signup', 300, 10),
    ('POST', '/login', 300, 10);
