-- name: CreateRatelimitBucketIfAbsent :exec
INSERT INTO ratelimit_buckets (
    user_id,
    endpoint,
    request_count,
    expire_at
)
VALUES (
    @user_id,
    @endpoint,
    @request_count,
    @expire_at
)
ON CONFLICT (user_id, endpoint) DO NOTHING;

-- name: UpdateRatelimitBucket :exec
UPDATE ratelimit_buckets
SET request_count = @request_count,
    expire_at = @expire_at
WHERE user_id = @user_id
  AND endpoint = @endpoint;
