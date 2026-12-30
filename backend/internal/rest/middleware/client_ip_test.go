package middleware

import (
	"net/http"
	"testing"
)

func TestClientIP(t *testing.T) {
	type clientIPInput struct{ header, remoteAddr string }
	tests := []struct {
		name   string
		input  clientIPInput
		output string
	}{
		{name: "from the proxy", input: clientIPInput{header: "203.0.113.7", remoteAddr: "10.0.0.1:5000"}, output: "203.0.113.7"},
		{name: "without the header", input: clientIPInput{remoteAddr: "10.0.0.1:5000"}, output: "10.0.0.1"},
		{name: "not an address", input: clientIPInput{header: "unknown", remoteAddr: "10.0.0.1:5000"}, output: "10.0.0.1"},
		{name: "IPv6 counted by /64", input: clientIPInput{header: "2001:db8:1:2:3:4:5:6"}, output: "2001:db8:1:2::/64"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := &http.Request{Header: http.Header{}, RemoteAddr: tt.input.remoteAddr}
			sut.Header.Set(clientIPHeader, tt.input.header)

			// Act
			got := ClientIP(sut)

			// Assert
			if got != tt.output {
				t.Errorf("got %q, want %q", got, tt.output)
			}
		})
	}
}
