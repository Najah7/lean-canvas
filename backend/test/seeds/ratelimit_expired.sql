INSERT INTO ratelimit_buckets (user_id, endpoint, request_count, expire_at)
SELECT 'user-id', endpoint, max_requests, now() - interval '1 second' FROM ratelimits;
