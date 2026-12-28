package rest

import "net/http"

// Declared here, so that the handlers do not depend on the router library.
type URLParams interface {
	Get(r *http.Request, name string) string
}
