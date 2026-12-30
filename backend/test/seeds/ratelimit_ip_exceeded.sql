-- The address the feature tests call the server from.
INSERT INTO ratelimit_ip_buckets (ip_address, method, path, request_count, expire_at)
SELECT '127.0.0.1', method, path, max_requests, now() + interval '1 hour' FROM ratelimits;
