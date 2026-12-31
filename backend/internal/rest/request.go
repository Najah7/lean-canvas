package rest

import (
	"encoding/json"
	"net/http"
)

const maxBodyBytes = 4 << 10

func decodeBody(w http.ResponseWriter, r *http.Request, dst any) bool {
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes)).Decode(dst); err != nil {
		WriteErrorMessage(w, http.StatusBadRequest, "invalid request body")
		return false
	}
	return true
}
