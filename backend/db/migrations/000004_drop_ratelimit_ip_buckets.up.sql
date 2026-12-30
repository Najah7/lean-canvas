-- The WAF in front of the web app limits requests by client IP address.
DROP TABLE ratelimit_ip_buckets;

DELETE FROM ratelimits WHERE (method, path) IN (('POST', '/signup'), ('POST', '/login'));
