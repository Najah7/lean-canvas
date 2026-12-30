package rest

type HealthResponse struct {
	Status string `json:"status" example:"ok" validate:"required"`
}
