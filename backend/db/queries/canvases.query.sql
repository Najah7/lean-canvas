-- name: GetCanvas :one
SELECT id, user_id, title, frame, created_at, updated_at, last_opened_at
FROM canvases
WHERE id = @id
  AND deleted_at IS NULL;

-- name: GetDeletedCanvas :one
SELECT id, user_id, title, frame, created_at, updated_at, last_opened_at
FROM canvases
WHERE id = @id
  AND deleted_at IS NOT NULL;

-- name: ListCanvasesByUserID :many
SELECT id, user_id, title, frame, created_at, updated_at, last_opened_at
FROM canvases
WHERE user_id = @user_id
  AND deleted_at IS NULL
ORDER BY last_opened_at DESC, id DESC;
