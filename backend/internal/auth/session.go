package auth

import "time"

const SessionExpiryDuration = time.Hour

type Session struct {
	ID     string
	Expiry time.Time
	UserID string
}

func NewEmptySession() Session {
	return Session{}
}

func NewSession(id, userID string) Session {
	return Session{
		ID:     id,
		Expiry: time.Now().Add(SessionExpiryDuration),
		UserID: userID,
	}
}

func (s Session) IsZero() bool {
	return s.ID == "" && s.Expiry.IsZero() && s.UserID == ""
}

func (s Session) IsExpired() bool {
	return !s.Expiry.After(time.Now())
}
