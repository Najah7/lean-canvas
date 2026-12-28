-- name: ListCanvasBlockTypes :many
SELECT key, parent_key, number, name, prompt, guide
FROM canvas_block_types
ORDER BY number, key;
