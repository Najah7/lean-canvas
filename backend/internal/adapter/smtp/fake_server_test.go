package smtp

import (
	"net"
	"net/textproto"
	"strings"
	"testing"
)

// Takes one mail, answering RCPT with rcptReply.
type fakeServer struct {
	host     string
	port     string
	received chan string
}

func newFakeServer(t *testing.T, rcptReply string) fakeServer {
	t.Helper()
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = listener.Close() })
	host, port, err := net.SplitHostPort(listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	server := fakeServer{host: host, port: port, received: make(chan string, 1)}
	go server.serve(listener, rcptReply)
	return server
}

func (s fakeServer) serve(listener net.Listener, rcptReply string) {
	conn, err := listener.Accept()
	if err != nil {
		return
	}
	session := textproto.NewConn(conn)
	defer func() { _ = session.Close() }()
	reply := func(line string) { _ = session.PrintfLine("%s", line) }

	reply("220 ready")
	for {
		line, err := session.ReadLine()
		if err != nil {
			return
		}
		switch command, _, _ := strings.Cut(line, " "); command {
		case "RCPT":
			reply(rcptReply)
		case "DATA":
			reply("354 go ahead")
			data, err := session.ReadDotBytes()
			if err != nil {
				return
			}
			s.received <- string(data)
			reply("250 ok")
		case "QUIT":
			reply("221 bye")
			return
		default:
			reply("250 ok")
		}
	}
}
