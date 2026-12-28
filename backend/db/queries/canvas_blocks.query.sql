-- name: GetCanvasBlock :one
SELECT canvas_id, block_type_key, content
FROM canvas_blocks
WHERE canvas_id = @canvas_id
  AND block_type_key = @block_type_key;

-- name: ListCanvasBlocksByCanvasID :many
SELECT canvas_id, block_type_key, content
FROM canvas_blocks
WHERE canvas_id = @canvas_id;

-- name: ListCanvasBlocksByCanvasIDs :many
SELECT canvas_id, block_type_key, content
FROM canvas_blocks
WHERE canvas_id = ANY(@canvas_ids::text[]);
