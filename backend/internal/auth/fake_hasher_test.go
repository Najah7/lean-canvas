package auth

type fakeHasher struct{ err error }

func (h fakeHasher) Hash(password string) (string, error) { return "hashed:" + password, h.err }

func (h fakeHasher) Matches(password, hash string) bool { return hash == "hashed:"+password }
