-- name: GetRatelimitIPBucket :one
SELECT ip_address, method, path, request_count, expire_at
FROM ratelimit_ip_buckets
WHERE ip_address = @ip_address
  AND method = @method
  AND path = @path;

-- name: LockRatelimitIPBucket :one
SELECT ip_address
FROM ratelimit_ip_buckets
WHERE ip_address = @ip_address
  AND method = @method
  AND path = @path
FOR UPDATE;
