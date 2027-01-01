-- name: CreatePendingSignupIfAbsent :exec
INSERT INTO pending_signups (
    email,
    token_hash,
    expires_at,
    sent_at
)
VALUES (
    @email,
    @token_hash,
    @expires_at,
    @sent_at
)
ON CONFLICT (email) DO NOTHING;

-- name: UpdatePendingSignup :exec
UPDATE pending_signups
SET email = @new_email,
    token_hash = @token_hash,
    expires_at = @expires_at,
    sent_at = @sent_at
WHERE email = @email;

-- name: DeletePendingSignup :exec
DELETE FROM pending_signups
WHERE email = @email;
