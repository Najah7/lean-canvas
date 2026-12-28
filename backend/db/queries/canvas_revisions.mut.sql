-- name: CreateCanvasRevision :one
INSERT INTO canvas_revisions (
    id,
    canvas_id
)
VALUES (
    @id,
    @canvas_id
)
RETURNING id, canvas_id, created_at;

-- name: DeleteCanvasRevision :one
DELETE FROM canvas_revisions
WHERE id = @id
RETURNING id, canvas_id, created_at;
