package chi

import (
	"net/http"

	"github.com/riandyrn/otelchi"
)

func Tracing(serviceName string) func(http.Handler) http.Handler {
	return otelchi.Middleware(serviceName,
		otelchi.WithRequestMethodInSpanName(true),
		// The caller's trace is only linked. Cloud Run adds a trace context that is usually not sampled,
		// and following it would drop most traces.
		otelchi.WithPublicEndpoint(),
	)
}
