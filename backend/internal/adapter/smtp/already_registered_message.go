package smtp

const alreadyRegisteredSubject = "【Lean Canvas】このメールアドレスは登録済みです"

func alreadyRegisteredMessage(link string) (message, error) {
	text, err := render("already_registered.tmpl", struct{ Link string }{Link: link})
	if err != nil {
		return message{}, err
	}
	return message{subject: alreadyRegisteredSubject, text: text}, nil
}
