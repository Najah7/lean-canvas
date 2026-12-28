-- name: GetUser :one
SELECT id, email, password_hash, display_name
FROM users
WHERE email = @email;

-- name: GetUserByID :one
SELECT id, email, password_hash, display_name
FROM users
WHERE id = @id;
