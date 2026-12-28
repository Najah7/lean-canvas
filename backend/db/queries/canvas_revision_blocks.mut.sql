-- name: CreateCanvasRevisionBlock :one
INSERT INTO canvas_revision_blocks (
    revision_id,
    block_type_key,
    content
)
VALUES (
    @revision_id,
    @block_type_key,
    @content
)
RETURNING revision_id, block_type_key, content;
