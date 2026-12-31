# Applied by hand only, so that the pipeline cannot grant itself rights.
provider "google" {
  project = var.project_id
  region  = var.region

  default_labels = local.labels
}

locals {
  labels = {
    app        = "lean-canvas"
    managed_by = "terraform"
    purpose    = "cicd"
  }

  state_bucket = "lean-canvas-terraform-state"
}

data "terraform_remote_state" "api" {
  backend = "gcs"

  config = {
    bucket = local.state_bucket
    prefix = "api"
  }
}

# Only what gcp/api does not enable.
resource "google_project_service" "main" {
  for_each = toset([
    "cloudresourcemanager.googleapis.com",
    "iamcredentials.googleapis.com",
    "sts.googleapis.com",
  ])

  service            = each.value
  disable_on_destroy = false
}

resource "google_iam_workload_identity_pool" "main" {
  workload_identity_pool_id = "github-actions"
  display_name              = "GitHub Actions"

  depends_on = [google_project_service.main]
}

resource "google_iam_workload_identity_pool_provider" "main" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.main.workload_identity_pool_id
  workload_identity_pool_provider_id = "github"
  display_name                       = "GitHub"

  # The format of sub differs between repositories, so the identities are told apart by other claims.
  # environment is missing from the token of a job without one, which has() tolerates.
  attribute_mapping = {
    "google.subject"   = "assertion.sub"
    "attribute.access" = "has(assertion.environment) && assertion.environment == 'production' && assertion.ref == 'refs/heads/main' ? 'production' : has(assertion.environment) && assertion.environment == 'build' && assertion.ref == 'refs/heads/develop' ? 'build' : assertion.event_name == 'pull_request' ? 'pull_request' : 'none'"
  }

  # Numeric IDs, because a deleted name can be claimed by someone else.
  attribute_condition = "assertion.repository_id == '${var.github_repository_id}' && assertion.repository_owner_id == '${var.github_repository_owner_id}'"

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}
