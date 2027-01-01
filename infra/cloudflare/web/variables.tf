variable "account_id" {
  description = "Cloudflare account that owns the Worker."
  type        = string
}

variable "hostname" {
  description = "Domain the app is served at. Its zone must already be in the account."
  type        = string
}

variable "resend_dkim_record" {
  description = "Content of the DKIM TXT record resend._domainkey, as the domain page of Resend shows it."
  type        = string

  # Keeps the placeholder out of the DNS. validate does not read the var file, so only plan and apply fail.
  validation {
    condition     = startswith(var.resend_dkim_record, "p=")
    error_message = "Set resend_dkim_record to the DKIM value of the domain page of Resend, which starts with p=."
  }
}
