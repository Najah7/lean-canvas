-- name: CreateCanvasRevision :one
INSERT INTO canvas_revisions (
    id,
    canvas_id,
    title,
    frame,
    restored_from_id,
    created_at
)
VALUES (
    @id,
    @canvas_id,
    @title,
    @frame,
    sqlc.narg('restored_from_id'),
    -- now() is the same throughout a transaction, and restoring saves two revisions in one.
    clock_timestamp()
)
RETURNING id, canvas_id, created_at;

-- name: DeleteCanvasRevision :one
DELETE FROM canvas_revisions
WHERE id = @id
RETURNING id, canvas_id, created_at;
