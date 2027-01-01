-- name: CreateCanvas :one
INSERT INTO canvases (
    id,
    owner_id,
    title,
    kind,
    frame
)
VALUES (
    @id,
    @owner_id,
    @title,
    @kind,
    @frame
)
RETURNING id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token;

-- name: UpdateCanvas :one
UPDATE canvases
SET title = @title,
    frame = @frame
WHERE id = @id
  AND deleted_at IS NULL
RETURNING id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token;

-- name: MarkCanvasOpened :one
UPDATE canvases
SET last_opened_at = now()
WHERE id = @id
  AND deleted_at IS NULL
RETURNING id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token;

-- name: SoftDeleteCanvas :one
UPDATE canvases
SET deleted_at = now()
WHERE id = @id
  AND deleted_at IS NULL
RETURNING id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token;

-- name: RestoreCanvas :one
UPDATE canvases
SET deleted_at = NULL
WHERE id = @id
  AND deleted_at IS NOT NULL
RETURNING id, owner_id, title, kind, frame, created_at, updated_at, last_opened_at, share_token;

-- name: UpdateCanvasShareToken :one
UPDATE canvases
SET share_token = sqlc.narg('share_token')
WHERE id = @id
  AND deleted_at IS NULL
RETURNING id;
