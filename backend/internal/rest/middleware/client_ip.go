package middleware

import (
	"net"
	"net/http"
	"net/netip"
)

// Set by the proxy of the frontend, which drops the value sent by the browser.
const clientIPHeader = "X-Client-IP"

// One subscriber is usually given a whole /64, and could otherwise use a new address for every request.
const ipv6PrefixBits = 64

// The header is trusted because only the frontend can call the API.
func ClientIP(r *http.Request) string {
	address, err := netip.ParseAddr(r.Header.Get(clientIPHeader))
	if err != nil {
		host, _, splitErr := net.SplitHostPort(r.RemoteAddr)
		if splitErr != nil {
			return r.RemoteAddr
		}
		if address, err = netip.ParseAddr(host); err != nil {
			return host
		}
	}
	if address.Is6() && !address.Is4In6() {
		return netip.PrefixFrom(address, ipv6PrefixBits).Masked().String()
	}
	return address.String()
}
