-- name: CreateCanvas :one
INSERT INTO canvases (
    id,
    owner_id,
    title,
    frame
)
VALUES (
    @id,
    @owner_id,
    @title,
    @frame
)
RETURNING id, owner_id, title, frame, created_at, updated_at, last_opened_at;

-- name: UpdateCanvas :one
UPDATE canvases
SET title = @title,
    frame = @frame
WHERE id = @id
  AND deleted_at IS NULL
RETURNING id, owner_id, title, frame, created_at, updated_at, last_opened_at;

-- name: MarkCanvasOpened :one
UPDATE canvases
SET last_opened_at = now()
WHERE id = @id
  AND deleted_at IS NULL
RETURNING id, owner_id, title, frame, created_at, updated_at, last_opened_at;

-- name: SoftDeleteCanvas :one
UPDATE canvases
SET deleted_at = now()
WHERE id = @id
  AND deleted_at IS NULL
RETURNING id, owner_id, title, frame, created_at, updated_at, last_opened_at;

-- name: RestoreCanvas :one
UPDATE canvases
SET deleted_at = NULL
WHERE id = @id
  AND deleted_at IS NOT NULL
RETURNING id, owner_id, title, frame, created_at, updated_at, last_opened_at;
