package swagger

import (
	"net/http"

	httpSwagger "github.com/swaggo/http-swagger"
)

func UI() http.HandlerFunc {
	return httpSwagger.WrapHandler
}
