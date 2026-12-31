output "worker_name" {
  description = "Name of the Worker. It must match `name` in the wrangler config."
  value       = cloudflare_worker.main.name
}

output "url" {
  description = "Public URL of the app."
  value       = "https://${var.hostname}"
}

output "turnstile_site_key" {
  description = "Value of the repository variable TURNSTILE_SITE_KEY."
  value       = cloudflare_turnstile_widget.main.sitekey
}

output "turnstile_secret_key" {
  description = "Key with which the API verifies the tokens of the widget, for gcp/api."
  value       = cloudflare_turnstile_widget.main.secret
  sensitive   = true
}
