output "workload_identity_provider" {
  description = "Value of the repository variable GCP_WORKLOAD_IDENTITY_PROVIDER."
  value       = google_iam_workload_identity_pool_provider.main.name
}

output "plan_service_account" {
  description = "Value of the repository variable GCP_PLAN_SERVICE_ACCOUNT."
  value       = google_service_account.terraform_plan.email
}

output "apply_service_account" {
  description = "Value of the repository variable GCP_APPLY_SERVICE_ACCOUNT."
  value       = google_service_account.terraform_apply.email
}

output "backend_service_account" {
  description = "Value of the repository variable GCP_BACKEND_SERVICE_ACCOUNT."
  value       = google_service_account.backend.email
}

output "image_service_account" {
  description = "Value of the repository variable GCP_IMAGE_SERVICE_ACCOUNT."
  value       = google_service_account.image.email
}

output "image_repository" {
  description = "Value of the repository variable GCP_IMAGE_REPOSITORY."
  value       = data.terraform_remote_state.api.outputs.image_repository
}
