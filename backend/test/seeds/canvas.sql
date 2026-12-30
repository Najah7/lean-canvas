INSERT INTO users (id, email, password_hash, display_name) VALUES ('user-id', 'registered@example.com', 'unused', 'Alice');
INSERT INTO sessions (id, user_id, expires_at) VALUES ('existing-session', 'user-id', now() + interval '1 hour');
INSERT INTO canvases (id, owner_id, title, frame) VALUES ('canvas-id', 'user-id', 'My idea', 'oak');
INSERT INTO canvas_blocks (canvas_id, block_type_key, content) VALUES ('canvas-id', 'problem', 'new');
INSERT INTO canvas_revisions (id, canvas_id, title, frame) VALUES ('revision-id', 'canvas-id', 'My idea', 'oak');
INSERT INTO canvas_revision_blocks (revision_id, block_type_key, content) VALUES ('revision-id', 'problem', 'old');
