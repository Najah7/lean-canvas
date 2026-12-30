-- name: GetRatelimitBucket :one
SELECT user_id, method, path, request_count, expire_at
FROM ratelimit_buckets
WHERE user_id = @user_id
  AND method = @method
  AND path = @path;

-- name: LockRatelimitBucket :one
SELECT user_id
FROM ratelimit_buckets
WHERE user_id = @user_id
  AND method = @method
  AND path = @path
FOR UPDATE;
