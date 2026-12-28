-- name: ListCanvasRevisionBlocksByRevisionID :many
SELECT revision_id, block_type_key, content
FROM canvas_revision_blocks
WHERE revision_id = @revision_id;
