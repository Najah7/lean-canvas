package chi

import (
	"net/http"

	"github.com/go-chi/chi/v5/middleware"
)

func RequestLogger(next http.Handler) http.Handler {
	return middleware.Logger(next)
}
