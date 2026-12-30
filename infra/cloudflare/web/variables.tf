variable "account_id" {
  description = "Cloudflare account that owns the Worker."
  type        = string
}

variable "hostname" {
  description = "Domain the app is served at. Its zone must already be in the account."
  type        = string
}
