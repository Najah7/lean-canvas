-- name: CreateSession :one
INSERT INTO sessions (
    id,
    user_id,
    expires_at
)
VALUES (
    @id,
    @user_id,
    @expires_at
)
RETURNING id, user_id, expires_at;

-- name: UpdateSession :one
UPDATE sessions
SET expires_at = @expires_at
WHERE id = @id
RETURNING id, user_id, expires_at;

-- name: DeleteSession :one
DELETE FROM sessions
WHERE id = @id
RETURNING id, user_id, expires_at;
