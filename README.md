# Lean Canvas

English | [日本語](README.ja.md)

- Website: https://lean-canvas.najahmatsuo7.workers.dev
- API docs: https://lean-canvas.najahmatsuo7.workers.dev/docs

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

## Features

- Sign up / Log in / Log out
- Create Lean Canvases
- Manage Lean Canvases
- Export Lean Canvases (PDF, PNG)
- Share Lean Canvases (read-only link)

## Use Cases

1. Create a canvas to think through your own business
2. Share the canvas so the recipient can view it

## Infrastructure

![Browser to Cloudflare Workers to Cloud Run to Neon](infra/docs/architecture.png)

## Credits

[Lean Canvas](https://leanstack.com/leancanvas) was created by Ash Maurya, adapted from the Business Model Canvas ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details.
