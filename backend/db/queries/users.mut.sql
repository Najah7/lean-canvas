-- name: CreateUser :one
INSERT INTO users (id, email, password_hash, display_name)
VALUES (@id, @email, @password_hash, @display_name)
RETURNING id, email, password_hash, display_name;
