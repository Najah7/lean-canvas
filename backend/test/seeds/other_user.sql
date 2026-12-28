INSERT INTO users (id, email, password_hash, display_name) VALUES ('other-id', 'other@example.com', 'unused', 'Bob');
INSERT INTO sessions (id, user_id, expires_at) VALUES ('other-session', 'other-id', now() + interval '1 hour');
