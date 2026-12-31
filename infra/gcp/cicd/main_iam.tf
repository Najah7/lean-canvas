locals {
  principal_prefix = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.main.name}/attribute.access"

  # No secretAccessor: the provider keeps the payload in the state when it may not read it.
  plan_roles = [
    "roles/artifactregistry.reader",
    "roles/iam.serviceAccountViewer",
    "roles/monitoring.alertPolicyViewer",
    "roles/run.viewer",
    "roles/secretmanager.viewer",
    "roles/serviceusage.serviceUsageViewer",
  ]

  apply_roles = [
    "roles/artifactregistry.admin",
    "roles/iam.serviceAccountAdmin",
    "roles/iam.serviceAccountKeyAdmin",
    "roles/monitoring.alertPolicyEditor",
    "roles/run.admin",
    "roles/secretmanager.admin",
    "roles/serviceusage.serviceUsageAdmin",
  ]
}

resource "google_service_account" "terraform_plan" {
  account_id   = "lean-canvas-terraform-plan"
  display_name = "Lean Canvas Terraform plan"
}

resource "google_service_account" "terraform_apply" {
  account_id   = "lean-canvas-terraform-apply"
  display_name = "Lean Canvas Terraform apply"
}

resource "google_service_account" "backend" {
  account_id   = "lean-canvas-backend-cd"
  display_name = "Lean Canvas backend CD"
}

resource "google_service_account" "image" {
  account_id   = "lean-canvas-image-push"
  display_name = "Lean Canvas image push"
}

resource "google_service_account_iam_member" "terraform_plan" {
  service_account_id = google_service_account.terraform_plan.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "${local.principal_prefix}/pull_request"
}

resource "google_service_account_iam_member" "terraform_apply" {
  service_account_id = google_service_account.terraform_apply.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "${local.principal_prefix}/production"
}

resource "google_service_account_iam_member" "backend" {
  service_account_id = google_service_account.backend.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "${local.principal_prefix}/production"
}

# Its own identity, so that what runs from develop can reach neither the state nor the production database.
resource "google_service_account_iam_member" "image" {
  service_account_id = google_service_account.image.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "${local.principal_prefix}/build"
}

resource "google_project_iam_member" "terraform_plan" {
  for_each = toset(local.plan_roles)

  project = var.project_id
  role    = each.value
  member  = google_service_account.terraform_plan.member
}

resource "google_project_iam_member" "terraform_apply" {
  for_each = toset(local.apply_roles)

  project = var.project_id
  role    = each.value
  member  = google_service_account.terraform_apply.member
}

# Cloud Run lets only those who may act as its service account deploy a revision.
resource "google_service_account_iam_member" "api_user" {
  service_account_id = data.terraform_remote_state.api.outputs.api_service_account_name
  role               = "roles/iam.serviceAccountUser"
  member             = google_service_account.terraform_apply.member
}

resource "google_storage_bucket_iam_member" "terraform_plan" {
  bucket = local.state_bucket
  role   = "roles/storage.objectViewer"
  member = google_service_account.terraform_plan.member
}

resource "google_storage_bucket_iam_member" "terraform_apply" {
  bucket = local.state_bucket
  role   = "roles/storage.objectUser"
  member = google_service_account.terraform_apply.member
}

resource "google_artifact_registry_repository_iam_member" "image" {
  repository = data.terraform_remote_state.api.outputs.repository_id
  role       = "roles/artifactregistry.writer"
  member     = google_service_account.image.member
}

# Migrations read the database URL from the state of neon/database.
resource "google_storage_bucket_iam_member" "backend" {
  bucket = local.state_bucket
  role   = "roles/storage.objectViewer"
  member = google_service_account.backend.member

  # terraform init lists the states, and listing is checked against the bucket rather than the objects.
  # So the names of all states are visible, but only those under database/ can be read.
  condition {
    title = "database-state-only"
    expression = join(" || ", [
      "resource.type == \"storage.googleapis.com/Bucket\"",
      "resource.name.startsWith(\"projects/_/buckets/${local.state_bucket}/objects/database/\")",
    ])
  }
}
