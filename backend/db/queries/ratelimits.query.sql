-- name: GetRatelimit :one
SELECT method, path, window_seconds, max_requests
FROM ratelimits
WHERE method = @method
  AND path = @path;
