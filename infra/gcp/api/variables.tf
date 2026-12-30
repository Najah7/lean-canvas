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
