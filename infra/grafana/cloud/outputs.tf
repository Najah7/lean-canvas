output "stack_url" {
  description = "URL of the Grafana of the stack."
  value       = grafana_cloud_stack.main.url
}

output "otlp_endpoint" {
  description = "Value of OTEL_EXPORTER_OTLP_ENDPOINT for the API."
  value       = "${grafana_cloud_stack.main.otlp_url}/otlp"
}

output "otlp_headers" {
  description = "Value of OTEL_EXPORTER_OTLP_HEADERS for the API."
  # The space after Basic is percent-encoded, as the format of the variable requires.
  value     = "Authorization=Basic%20${base64encode("${grafana_cloud_stack.main.id}:${grafana_cloud_access_policy_token.main.token}")}"
  sensitive = true
}
