-- name: GetCanvas :one
SELECT id, user_id, title, frame, created_at, updated_at
FROM canvases
WHERE id = @id;

-- name: ListCanvasesByUserID :many
SELECT id, user_id, title, frame, created_at, updated_at
FROM canvases
WHERE user_id = @user_id
ORDER BY updated_at DESC, id DESC;
