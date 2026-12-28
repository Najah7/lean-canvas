-- name: GetCanvasBlock :one
SELECT canvas_id, block_type_key, content
FROM canvas_blocks
WHERE canvas_id = @canvas_id
  AND block_type_key = @block_type_key;

-- name: ListCanvasBlocksByCanvasID :many
SELECT canvas_id, block_type_key, content
FROM canvas_blocks
WHERE canvas_id = @canvas_id;

-- name: ListCanvasBlocksByOwnerID :many
SELECT canvas_blocks.canvas_id, canvas_blocks.block_type_key, canvas_blocks.content
FROM canvas_blocks
JOIN canvases ON canvases.id = canvas_blocks.canvas_id
WHERE canvases.owner_id = @owner_id
  AND canvases.deleted_at IS NULL;
