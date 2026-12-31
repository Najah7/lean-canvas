# Lean Canvas

English | [日本語](README.ja.md)

- Website: https://lean-canvas.jp
- API docs: https://lean-canvas.jp/docs

## Overview

- A web service for creating and sharing Lean Canvases to think through a business
- **Purpose**
  - Organize a business idea on one page and make your thinking visible
  - Share it so others can understand the idea quickly

## Supported Languages

- Japanese

English support is planned.

## Screenshots

### Top page

![Top page with the headline and the button to start a canvas](docs/images/top-page.png)

### Editor

![Editor with the draft notes on the left and the nine blocks on the right](docs/images/lean-canvas.png)

### Canvas list

![Canvas list with the examples and the recent canvases](docs/images/lean-canvases.png)

### Change history

![Change history with a past version of the canvas on the left and the list of versions on the right](docs/images/lean-canvas-history.png)

## Features

- Sign up / Log in / Log out
- Create Lean Canvases
- Manage Lean Canvases
- Manage the change history of Lean Canvases
  - Look back at past versions and see which blocks each one changed
  - Compare a version with the one before it
  - Restore a past version, or copy it as a new canvas
- Export Lean Canvases (PDF, PNG)
- Share Lean Canvases (read-only link)

## Use Cases

1. Create a canvas to think through your own business
2. Share the canvas so the recipient can view it

## Development

You need Docker, Go, pnpm and [direnv](https://direnv.net). direnv loads `backend/.env` through `.envrc`, so [set up its shell hook](https://direnv.net/docs/hook.html) first.

```sh
# Environment variables, once
cp backend/.env.example backend/.env
direnv allow

# Database
make db/up migrate/up

# Mailpit, which catches the signup mails, at http://localhost:8025
make mail/up

# Grafana for logs and traces, at http://localhost:3001
make otel/up

# API, in its own terminal
cd backend && make dev

# Web app at http://localhost:3000, in its own terminal
cd frontend && pnpm install && pnpm dev
```

## Infrastructure

![Browser to Cloudflare Workers to Cloud Run to Neon, with logs and traces sent to Grafana Cloud](infra/docs/architecture.png)

## Credits

[Lean Canvas](https://leanstack.com/leancanvas) was created by Ash Maurya, adapted from the Business Model Canvas ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details.
