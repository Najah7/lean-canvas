output "stack_url" {
  description = "URL of the Grafana of the stack."
  value       = grafana_cloud_stack.main.url
}

output "otlp_url" {
  description = "Base URL of the OTLP endpoint."
  value       = grafana_cloud_stack.main.otlp_url
}

output "otlp_username" {
  description = "Username of the basic authentication of the OTLP endpoint."
  value       = grafana_cloud_stack.main.id
}
