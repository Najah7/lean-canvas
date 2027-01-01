-- name: GetCanvas :one
SELECT id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token
FROM canvases
WHERE id = @id
  AND owner_id = @owner_id
  AND deleted_at IS NULL;

-- name: LockCanvas :one
SELECT id
FROM canvases
WHERE id = @id
  AND deleted_at IS NULL
FOR UPDATE;

-- name: GetDeletedCanvas :one
SELECT id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token
FROM canvases
WHERE id = @id
  AND owner_id = @owner_id
  AND deleted_at IS NOT NULL;

-- name: ListCanvasesByLastOpened :many
SELECT id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token
FROM canvases
WHERE owner_id = @owner_id
  AND deleted_at IS NULL
  AND title ILIKE @title_pattern
  -- Without a cursor every canvas comes before infinity, and the condition can still use the index.
  AND (last_opened_at, id) < (
    COALESCE(sqlc.narg('cursor_last_opened_at')::timestamptz, 'infinity'),
    COALESCE(sqlc.narg('cursor_id')::text, '')
  )
ORDER BY last_opened_at DESC, id DESC
LIMIT @page_size;

-- name: ListCanvasesByTitle :many
SELECT id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token
FROM canvases
WHERE owner_id = @owner_id
  AND deleted_at IS NULL
  AND title ILIKE @title_pattern
  -- Without a cursor every canvas comes after a non-blank empty title.
  AND (btrim(title, E' \t\n\r\u3000') = '', title COLLATE "ja-x-icu", id) > (
    COALESCE(btrim(sqlc.narg('cursor_title')::text, E' \t\n\r\u3000') = '', false),
    COALESCE(sqlc.narg('cursor_title')::text, ''),
    COALESCE(sqlc.narg('cursor_id')::text, '')
  )
ORDER BY btrim(title, E' \t\n\r\u3000') = '', title COLLATE "ja-x-icu", id
LIMIT @page_size;

-- name: GetCanvasByShareToken :one
SELECT id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token
FROM canvases
WHERE share_token = @share_token::text
  AND deleted_at IS NULL;
