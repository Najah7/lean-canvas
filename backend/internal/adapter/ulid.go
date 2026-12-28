package adapter

import (
	"crypto/rand"
	"time"

	"github.com/oklog/ulid/v2"
)

type ULIDGenerator struct{}

func (ULIDGenerator) NewID() string {
	// The entropy must be unpredictable, because these IDs are also used as session tokens.
	id, err := ulid.New(ulid.Timestamp(time.Now()), rand.Reader)
	if err != nil {
		panic(err)
	}
	return id.String()
}
