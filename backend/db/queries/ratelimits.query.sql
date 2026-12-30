-- name: GetRatelimit :one
SELECT endpoint, window_seconds, max_requests
FROM ratelimits
WHERE endpoint = @endpoint;
