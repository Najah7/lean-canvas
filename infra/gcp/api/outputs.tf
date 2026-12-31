output "api_origin" {
  description = "Origin of the API, for API_ORIGIN of the frontend. It is also the audience of the ID tokens of the Worker."
  value       = google_cloud_run_v2_service.main.uri
}

output "service_name" {
  description = "Name of the Cloud Run service."
  value       = google_cloud_run_v2_service.main.name
}

output "image_repository" {
  description = "URI of the Artifact Registry repository to push API images to."
  value       = google_artifact_registry_repository.main.registry_uri
}

output "worker_credentials" {
  description = "Service account key (JSON) with which the Worker gets ID tokens to call the API."
  value       = base64decode(google_service_account_key.main.private_key)
  sensitive   = true
}

output "repository_id" {
  description = "Full ID of the Artifact Registry repository, for gcp/cicd to grant access to it."
  value       = google_artifact_registry_repository.main.id
}

output "api_service_account_name" {
  description = "Full name of the service account of the API, for gcp/cicd to let deployments act as it."
  value       = google_service_account.api.name
}
