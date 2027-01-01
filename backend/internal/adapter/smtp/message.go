package smtp

import (
	"bytes"
	"fmt"
	"mime"
	"mime/quotedprintable"
	"net/mail"
	"time"
)

const (
	MimeVersion             = "1.0"
	ContentType             = "text/plain; charset=utf-8"
	ContentTransferEncoding = "quoted-printable"
)

type message struct {
	subject string
	text    string
}

func (m message) encode(from *mail.Address, to string, date time.Time) ([]byte, error) {
	var data bytes.Buffer
	fmt.Fprintf(&data, "From: %s\r\n", from)
	fmt.Fprintf(&data, "To: %s\r\n", to)
	fmt.Fprintf(&data, "Subject: %s\r\n", mime.BEncoding.Encode("utf-8", m.subject))
	fmt.Fprintf(&data, "Date: %s\r\n", date.Format(time.RFC1123Z))
	data.WriteString("MIME-Version: " + MimeVersion + "\r\n")
	data.WriteString("Content-Type: " + ContentType + "\r\n")
	data.WriteString("Content-Transfer-Encoding: " + ContentTransferEncoding + "\r\n\r\n")

	body := quotedprintable.NewWriter(&data)
	if _, err := body.Write([]byte(m.text)); err != nil {
		return nil, err
	}
	if err := body.Close(); err != nil {
		return nil, err
	}
	return data.Bytes(), nil
}
