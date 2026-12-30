-- name: CreateRatelimitIPBucketIfAbsent :exec
INSERT INTO ratelimit_ip_buckets (
    ip_address,
    endpoint,
    request_count,
    expire_at
)
VALUES (
    @ip_address,
    @endpoint,
    @request_count,
    @expire_at
)
ON CONFLICT (ip_address, endpoint) DO NOTHING;

-- name: UpdateRatelimitIPBucket :exec
UPDATE ratelimit_ip_buckets
SET request_count = @request_count,
    expire_at = @expire_at
WHERE ip_address = @ip_address
  AND endpoint = @endpoint;
