-- name: ListCanvasRevisionBlocksByRevisionID :many
SELECT revision_id, block_type_key, content
FROM canvas_revision_blocks
WHERE revision_id = @revision_id;

-- name: ListCanvasRevisionBlocksByCanvasID :many
SELECT block.revision_id, block.block_type_key, block.content
FROM canvas_revision_blocks AS block
JOIN canvas_revisions AS revision ON revision.id = block.revision_id
WHERE revision.canvas_id = @canvas_id;
