-- name: GetCanvas :one
SELECT id, owner_id, title, frame, created_at, updated_at, last_opened_at
FROM canvases
WHERE id = @id
  AND deleted_at IS NULL;

-- name: LockCanvas :one
SELECT id
FROM canvases
WHERE id = @id
  AND deleted_at IS NULL
FOR UPDATE;

-- name: GetDeletedCanvas :one
SELECT id, owner_id, title, frame, created_at, updated_at, last_opened_at
FROM canvases
WHERE id = @id
  AND deleted_at IS NOT NULL;

-- name: ListCanvasesByOwnerID :many
SELECT id, owner_id, title, frame, created_at, updated_at, last_opened_at
FROM canvases
WHERE owner_id = @owner_id
  AND deleted_at IS NULL
ORDER BY last_opened_at DESC, id DESC;
