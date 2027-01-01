package auth

import "context"

type fakeMail struct {
	to    Email
	token SignupToken
}

type fakeMailer struct {
	verifications []fakeMail
	notices       []Email
	err           error
}

func (m *fakeMailer) SendSignupVerification(_ context.Context, to Email, token SignupToken) error {
	if m.err != nil {
		return m.err
	}
	m.verifications = append(m.verifications, fakeMail{to: to, token: token})
	return nil
}

func (m *fakeMailer) SendAlreadyRegistered(_ context.Context, to Email) error {
	if m.err != nil {
		return m.err
	}
	m.notices = append(m.notices, to)
	return nil
}
