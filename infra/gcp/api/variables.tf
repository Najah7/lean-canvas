variable "project_id" {
  description = "ID of the Google Cloud project."
  type        = string
}

variable "region" {
  description = "Region of the Cloud Run service and the Artifact Registry repository."
  type        = string
}

variable "image_tag" {
  description = "Tag of the API image in the Artifact Registry repository, as make image/push prints it."
  type        = string
}

variable "resend_api_key" {
  description = "API key of Resend with which the API sends mail."
  type        = string
  sensitive   = true

  # Fails the plan rather than every signup when the key is missing.
  validation {
    condition     = startswith(var.resend_api_key, "re_")
    error_message = "Set TF_VAR_resend_api_key to an API key of Resend, which starts with re_."
  }
}

variable "smtp_host" {
  description = "Mail server the API sends mail through."
  type        = string
}

variable "smtp_port" {
  description = "Submission port of the mail server, with STARTTLS."
  type        = string
}

variable "smtp_username" {
  description = "User name of the mail server."
  type        = string
}

variable "mail_from" {
  description = "Sender of the mail of the API, at a domain verified in Resend."
  type        = string
}

variable "app_origin" {
  description = "Origin of the web app, which the links in the mail point to."
  type        = string
}
