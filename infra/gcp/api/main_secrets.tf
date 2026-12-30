data "terraform_remote_state" "database" {
  backend = "gcs"

  config = {
    bucket = "lean-canvas-terraform-state"
    prefix = "database"
  }
}

resource "google_secret_manager_secret" "main" {
  secret_id = "lean-canvas-database-url"

  replication {
    auto {}
  }

  depends_on = [google_project_service.main]
}

resource "google_secret_manager_secret_version" "main" {
  secret = google_secret_manager_secret.main.id

  # Cloud Run instances scale out and each opens its own pool, so go through Neon's pooler.
  secret_data = data.terraform_remote_state.database.outputs.database_url_pooled
}

resource "google_secret_manager_secret_iam_member" "main" {
  secret_id = google_secret_manager_secret.main.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}
