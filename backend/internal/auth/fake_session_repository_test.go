package auth

import (
	"context"
	"slices"
)

type fakeSessionRepository struct {
	sessions []Session
	findErr  error
	writeErr error
}

func (r *fakeSessionRepository) index(sessionID string) int {
	return slices.IndexFunc(r.sessions, func(s Session) bool { return s.ID == sessionID })
}

func (r *fakeSessionRepository) FindByID(_ context.Context, sessionID string) (Session, error) {
	if r.findErr != nil {
		return NewEmptySession(), r.findErr
	}
	i := r.index(sessionID)
	if i < 0 {
		return NewEmptySession(), ErrSessionNotFound
	}
	return r.sessions[i], nil
}

func (r *fakeSessionRepository) Save(_ context.Context, session Session) (Session, error) {
	if r.writeErr != nil {
		return NewEmptySession(), r.writeErr
	}
	r.sessions = append(r.sessions, session)
	return session, nil
}

func (r *fakeSessionRepository) Replace(_ context.Context, sessionID string, session Session) (Session, error) {
	if r.writeErr != nil {
		return NewEmptySession(), r.writeErr
	}
	i := r.index(sessionID)
	if i < 0 {
		return NewEmptySession(), ErrSessionNotFound
	}
	r.sessions[i] = session
	return session, nil
}

func (r *fakeSessionRepository) Delete(_ context.Context, sessionID string) error {
	if r.writeErr != nil {
		return r.writeErr
	}
	i := r.index(sessionID)
	if i < 0 {
		return ErrSessionNotFound
	}
	r.sessions = slices.Delete(r.sessions, i, i+1)
	return nil
}
