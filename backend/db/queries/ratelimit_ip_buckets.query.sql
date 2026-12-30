-- name: GetRatelimitIPBucket :one
SELECT ip_address, endpoint, request_count, expire_at
FROM ratelimit_ip_buckets
WHERE ip_address = @ip_address
  AND endpoint = @endpoint;

-- name: LockRatelimitIPBucket :one
SELECT ip_address
FROM ratelimit_ip_buckets
WHERE ip_address = @ip_address
  AND endpoint = @endpoint
FOR UPDATE;
