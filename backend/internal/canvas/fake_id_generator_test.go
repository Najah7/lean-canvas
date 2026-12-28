package canvas

import "fmt"

type fakeIDGenerator struct {
	count int
}

func (g *fakeIDGenerator) NewID() string {
	g.count++
	return fmt.Sprintf("id-%d", g.count)
}
