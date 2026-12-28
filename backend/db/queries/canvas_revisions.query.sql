-- name: GetCanvasRevision :one
SELECT id, canvas_id, created_at
FROM canvas_revisions
WHERE id = @id;

-- name: ListCanvasRevisionsByCanvasID :many
SELECT id, canvas_id, created_at
FROM canvas_revisions
WHERE canvas_id = @canvas_id
ORDER BY created_at DESC, id DESC;
