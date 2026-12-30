output "database_url_pooled" {
  description = "Connection URL through the pooler, for the API."
  value       = neon_project.main.connection_uri_pooler
  sensitive   = true
}

output "database_url_direct" {
  description = "Direct connection URL for running migrations."
  value       = neon_project.main.connection_uri
  sensitive   = true
}
