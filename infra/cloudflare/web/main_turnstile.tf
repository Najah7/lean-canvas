resource "cloudflare_turnstile_widget" "main" {
  account_id = var.account_id
  name       = "lean-canvas"
  domains    = [var.hostname]
  # Cloudflare decides whether a person has to do anything.
  mode = "managed"
}
