package ratelimit

type Endpoint struct {
	Method string
	// The route with its parameters unfilled, such as "/canvases/{canvasID}".
	Path string
}
