-- name: CreateUser :one
INSERT INTO users (id, email, password_hash)
VALUES (@id, @email, @password_hash)
RETURNING id, email, password_hash;
