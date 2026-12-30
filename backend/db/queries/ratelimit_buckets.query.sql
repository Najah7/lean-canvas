-- name: GetRatelimitBucket :one
SELECT user_id, endpoint, request_count, expire_at
FROM ratelimit_buckets
WHERE user_id = @user_id
  AND endpoint = @endpoint;

-- name: LockRatelimitBucket :one
SELECT user_id
FROM ratelimit_buckets
WHERE user_id = @user_id
  AND endpoint = @endpoint
FOR UPDATE;
