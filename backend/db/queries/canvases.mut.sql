-- name: CreateCanvas :one
INSERT INTO canvases (
    id,
    user_id,
    title,
    frame
)
VALUES (
    @id,
    @user_id,
    @title,
    @frame
)
RETURNING id, user_id, title, frame, created_at, updated_at;

-- name: UpdateCanvas :one
UPDATE canvases
SET title = @title,
    frame = @frame
WHERE id = @id
RETURNING id, user_id, title, frame, created_at, updated_at;

-- name: DeleteCanvas :one
DELETE FROM canvases
WHERE id = @id
RETURNING id, user_id, title, frame, created_at, updated_at;
