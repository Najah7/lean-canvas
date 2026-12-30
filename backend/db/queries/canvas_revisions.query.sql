-- name: GetCanvasRevision :one
SELECT revision.id, revision.canvas_id, revision.title, revision.frame, revision.created_at,
    source.id AS restored_from_id, source.created_at AS restored_from_created_at
FROM canvas_revisions AS revision
LEFT JOIN canvas_revisions AS source ON source.id = revision.restored_from_id
WHERE revision.id = @id;

-- name: ListCanvasRevisionsByCanvasID :many
SELECT revision.id, revision.canvas_id, revision.title, revision.frame, revision.created_at,
    source.id AS restored_from_id, source.created_at AS restored_from_created_at
FROM canvas_revisions AS revision
LEFT JOIN canvas_revisions AS source ON source.id = revision.restored_from_id
WHERE revision.canvas_id = @canvas_id
ORDER BY revision.created_at DESC, revision.id DESC;
