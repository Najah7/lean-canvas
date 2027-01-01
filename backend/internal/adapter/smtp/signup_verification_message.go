package smtp

import "github.com/Najah7/lean-canvas/backend/internal/auth"

const signupVerificationSubject = "【Lean Canvas】メールアドレスの確認"

func signupVerificationMessage(link string) (message, error) {
	text, err := render("signup_verification.tmpl", struct {
		Link          string
		ExpiryMinutes int
	}{Link: link, ExpiryMinutes: int(auth.SignupTokenExpiryDuration.Minutes())})
	if err != nil {
		return message{}, err
	}
	return message{subject: signupVerificationSubject, text: text}, nil
}
