package auth

import "context"

type fakeHumanVerifier struct{ err error }

func (v fakeHumanVerifier) Verify(context.Context, string) error { return v.err }
