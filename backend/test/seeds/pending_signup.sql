-- The hashes are SHA-256 of the tokens "valid-token", "expired-token" and "registered-token".
INSERT INTO pending_signups (email, token_hash, expires_at, sent_at)
VALUES
    ('new@example.com', '397a2a9c5bf5e2ccec38c2596b682bb1bd05fe6e4ecea6c10cf42755ff225403', now() + interval '30 minutes', now()),
    ('expired@example.com', 'b52b3ef2233858ce1156d85f235cf2c41eddfa8ca1eedc924398b9af1db303cb', now() - interval '1 minute', now() - interval '31 minutes'),
    ('registered@example.com', '1ff0b2559ee331b78e9db41ae854e155ba2bca044fd555c365f30501ed185358', now() + interval '30 minutes', now());
