data "terraform_remote_state" "database" {
  backend = "gcs"

  config = {
    bucket = "lean-canvas-terraform-state"
    prefix = "database"
  }
}

data "terraform_remote_state" "cloud" {
  backend = "gcs"

  config = {
    bucket = "lean-canvas-terraform-state"
    prefix = "cloud"
  }
}

data "terraform_remote_state" "web" {
  backend = "gcs"

  config = {
    bucket = "lean-canvas-terraform-state"
    prefix = "frontend"
  }
}

resource "google_secret_manager_secret" "database_url" {
  secret_id = "lean-canvas-database-url"

  replication {
    auto {}
  }

  depends_on = [google_project_service.main]
}

resource "google_secret_manager_secret_version" "database_url" {
  secret = google_secret_manager_secret.database_url.id

  # Cloud Run instances scale out and each opens its own pool, so go through Neon's pooler.
  secret_data = data.terraform_remote_state.database.outputs.database_url_pooled
}

resource "google_secret_manager_secret_iam_member" "database_url" {
  secret_id = google_secret_manager_secret.database_url.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}

resource "google_secret_manager_secret" "otlp_headers" {
  secret_id = "lean-canvas-otlp-headers"

  replication {
    auto {}
  }

  depends_on = [google_project_service.main]
}

resource "google_secret_manager_secret_version" "otlp_headers" {
  secret      = google_secret_manager_secret.otlp_headers.id
  secret_data = data.terraform_remote_state.cloud.outputs.otlp_headers
}

resource "google_secret_manager_secret_iam_member" "otlp_headers" {
  secret_id = google_secret_manager_secret.otlp_headers.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}

resource "google_secret_manager_secret" "turnstile_secret_key" {
  secret_id = "lean-canvas-turnstile-secret-key"

  replication {
    auto {}
  }

  depends_on = [google_project_service.main]
}

resource "google_secret_manager_secret_version" "turnstile_secret_key" {
  secret      = google_secret_manager_secret.turnstile_secret_key.id
  secret_data = data.terraform_remote_state.web.outputs.turnstile_secret_key
}

resource "google_secret_manager_secret_iam_member" "turnstile_secret_key" {
  secret_id = google_secret_manager_secret.turnstile_secret_key.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}

resource "google_secret_manager_secret" "resend_api_key" {
  secret_id = "lean-canvas-resend-api-key"

  replication {
    auto {}
  }

  depends_on = [google_project_service.main]
}

resource "google_secret_manager_secret_version" "resend_api_key" {
  secret      = google_secret_manager_secret.resend_api_key.id
  secret_data = var.resend_api_key
}

resource "google_secret_manager_secret_iam_member" "resend_api_key" {
  secret_id = google_secret_manager_secret.resend_api_key.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}

moved {
  from = google_secret_manager_secret.main
  to   = google_secret_manager_secret.database_url
}

moved {
  from = google_secret_manager_secret_version.main
  to   = google_secret_manager_secret_version.database_url
}

moved {
  from = google_secret_manager_secret_iam_member.main
  to   = google_secret_manager_secret_iam_member.database_url
}
