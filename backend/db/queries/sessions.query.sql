-- Expired sessions are returned too, so that the caller can delete them.
-- name: GetSession :one
SELECT *
FROM sessions
WHERE id = @id;
