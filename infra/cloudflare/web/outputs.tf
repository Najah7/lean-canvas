output "worker_name" {
  description = "Name of the Worker. It must match `name` in the wrangler config."
  value       = cloudflare_worker.main.name
}

output "url" {
  description = "Public URL of the app."
  value       = "https://${var.hostname}"
}
