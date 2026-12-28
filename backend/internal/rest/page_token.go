package rest

import (
	"encoding/base64"
	"encoding/json"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
)

// Encoded, so that clients pass it back as it is and its contents can change.
type pageToken struct {
	Sort         string    `json:"s"`
	LastOpenedAt time.Time `json:"o"`
	Title        string    `json:"t,omitempty"`
	ID           string    `json:"i"`
}

func encodePageToken(cursor *canvas.PageCursor) string {
	if cursor == nil {
		return ""
	}
	token := pageToken{Sort: string(cursor.Sort), ID: cursor.ID}
	if cursor.Sort == canvas.SortName {
		token.Title = cursor.Title
	} else {
		token.LastOpenedAt = cursor.LastOpenedAt
	}
	// A struct of strings and a time cannot fail to encode.
	data, _ := json.Marshal(token)
	return base64.RawURLEncoding.EncodeToString(data)
}

func decodePageToken(value string) (*canvas.PageCursor, error) {
	if value == "" {
		return nil, nil
	}
	data, err := base64.RawURLEncoding.DecodeString(value)
	if err != nil {
		return nil, canvas.ErrInvalidPageToken
	}
	var token pageToken
	if err := json.Unmarshal(data, &token); err != nil || token.ID == "" {
		return nil, canvas.ErrInvalidPageToken
	}
	return &canvas.PageCursor{Sort: canvas.CanvasSort(token.Sort), LastOpenedAt: token.LastOpenedAt, Title: token.Title, ID: token.ID}, nil
}
