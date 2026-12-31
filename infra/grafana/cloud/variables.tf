variable "stack_slug" {
  description = "Name of the stack and subdomain of https://<slug>.grafana.net, unique across Grafana Cloud."
  type        = string
}

variable "region_slug" {
  description = "Grafana Cloud region of the stack. Changing it replaces the stack."
  type        = string
}
