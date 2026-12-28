package canvas

import "crypto/rand"

// Whoever holds the token can read the canvas, so it must not be guessable, unlike the IDs.
func newShareToken() string {
	return rand.Text()
}
