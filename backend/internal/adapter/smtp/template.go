package smtp

import (
	"embed"
	"strings"
	"text/template"
)

// Embedded, so that the binary needs no files beside it.
//
//go:embed templates/*.tmpl
var templateFiles embed.FS

// Parsed at start, so that a broken template cannot wait until a mail is sent.
var templates = template.Must(template.New("").Option("missingkey=error").ParseFS(templateFiles, "templates/*.tmpl"))

func render(name string, data any) (string, error) {
	var text strings.Builder
	if err := templates.ExecuteTemplate(&text, name, data); err != nil {
		return "", err
	}
	return text.String(), nil
}
