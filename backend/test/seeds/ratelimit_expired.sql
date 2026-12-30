INSERT INTO ratelimit_buckets (user_id, method, path, request_count, expire_at)
SELECT 'user-id', method, path, max_requests, now() - interval '1 second' FROM ratelimits;
