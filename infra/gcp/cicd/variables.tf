variable "project_id" {
  description = "ID of the Google Cloud project."
  type        = string
}

variable "region" {
  description = "Default region of the provider."
  type        = string
}

variable "github_repository_id" {
  description = "Numeric ID of the GitHub repository whose workflows may authenticate."
  type        = string
}

variable "github_repository_owner_id" {
  description = "Numeric ID of the owner of the GitHub repository."
  type        = string
}
