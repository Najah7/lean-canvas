-- Expired sessions are returned too, so that the caller can delete them.
-- name: GetSession :one
SELECT id, user_id, expires_at
FROM sessions
WHERE id = @id;
