-- name: CreateCanvasBlock :one
INSERT INTO canvas_blocks (
    canvas_id,
    block_type_key,
    content
)
VALUES (
    @canvas_id,
    @block_type_key,
    @content
)
RETURNING canvas_id, block_type_key, content;

-- name: UpdateCanvasBlock :one
UPDATE canvas_blocks
SET content = @content
WHERE canvas_id = @canvas_id
  AND block_type_key = @block_type_key
RETURNING canvas_id, block_type_key, content;

-- name: DeleteCanvasBlock :one
DELETE FROM canvas_blocks
WHERE canvas_id = @canvas_id
  AND block_type_key = @block_type_key
RETURNING canvas_id, block_type_key, content;
