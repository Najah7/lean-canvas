package middleware

import (
	"fmt"
	"log/slog"
	"net/http"
	"runtime/debug"
)

type Recoverer struct {
	writeErrorMessage func(w http.ResponseWriter, status int, message string)
}

func NewRecoverer(writeErrorMessage func(w http.ResponseWriter, status int, message string)) *Recoverer {
	return &Recoverer{writeErrorMessage: writeErrorMessage}
}

// It goes inside the RequestLogger, so that the response of a panic is logged as well.
func (rc *Recoverer) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			recovered := recover()
			if recovered == nil {
				return
			}
			// net/http uses it to abort a response on purpose.
			if recovered == http.ErrAbortHandler {
				panic(recovered)
			}
			slog.LogAttrs(r.Context(), slog.LevelError, "panic recovered",
				slog.String("event.name", "exception"),
				slog.String("exception.message", fmt.Sprint(recovered)),
				slog.String("exception.stacktrace", string(debug.Stack())),
			)
			if recorder, ok := w.(*responseRecorder); ok && recorder.status != 0 {
				return
			}
			rc.writeErrorMessage(w, http.StatusInternalServerError, "internal server error")
		}()
		next.ServeHTTP(w, r)
	})
}
