-- name: GetPendingSignup :one
SELECT email, token_hash, expires_at, sent_at
FROM pending_signups
WHERE email = @email;

-- name: GetPendingSignupByTokenHash :one
SELECT email, token_hash, expires_at, sent_at
FROM pending_signups
WHERE token_hash = @token_hash;

-- name: LockPendingSignup :one
SELECT email
FROM pending_signups
WHERE email = @email
FOR UPDATE;
