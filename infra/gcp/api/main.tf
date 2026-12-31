provider "google" {
  project = var.project_id
  region  = var.region

  default_labels = local.labels
}

locals {
  labels = {
    app        = "lean-canvas"
    managed_by = "terraform"
    purpose    = "api"
  }

  repository_id = "lean-canvas"
  image_name    = "api"
  image         = "${google_artifact_registry_repository.main.registry_uri}/${local.image_name}:${var.image_tag}"

  # Q: Why 20
  # A: argon2id takes 19 MiB per password hash, so the default of 80 could exhaust the memory.
  max_concurrent_requests = 20

  # Q: Why 0
  # A: Nothing is billed while idle. The first request after that waits for an instance to start.
  min_instances = 0

  # Q: Why 2
  # A: It bounds the cost and the database connections when requests flood in, and is enough for the current traffic.
  max_instances = 2

  # Q: Why 8080
  # A: The API listens on it unless PORT says otherwise, as does the image the service is created with.
  container_port = 8080

  # Q: Why 1
  # A: Cloud Run needs at least one whole CPU to send an instance several requests at once.
  cpu_limit = "1"

  # Q: Why 512Mi
  # A: 20 concurrent password hashes take 380 MiB, which leaves room for the rest of the process.
  memory_limit = "512Mi"

  metric_filter = "resource.type = \"cloud_run_revision\" AND resource.labels.service_name = \"${google_cloud_run_v2_service.main.name}\""

  # Q: Why 300s
  # A: A single slow request or spike passes within it, while an outage is still noticed in minutes.
  alert_window = "300s"

  # Q: Why 5
  # A: The traffic is too low for an error ratio, which one failure out of a few requests would trip.
  max_server_errors = 5

  # Q: Why 2000
  # A: Password hashing is the slowest work of the API and takes well under this.
  max_latency_ms = 2000

  # Q: Why 0.8
  # A: It warns while there is still room before the instance is killed for running out of memory.
  max_memory_utilization = 0.8
}

resource "google_project_service" "main" {
  for_each = toset([
    "artifactregistry.googleapis.com",
    "iam.googleapis.com",
    "monitoring.googleapis.com",
    "run.googleapis.com",
    "secretmanager.googleapis.com",
  ])

  service            = each.value
  disable_on_destroy = false
}

resource "google_artifact_registry_repository" "main" {
  repository_id = local.repository_id
  format        = "DOCKER"
  location      = var.region

  depends_on = [google_project_service.main]
}

# Nothing uses the result: it makes the plan fail when image_tag names an image that was never pushed.
# It refers to no resource, not even by depends_on, so that it is not deferred to the apply.
data "google_artifact_registry_docker_image" "api" {
  location      = var.region
  repository_id = local.repository_id
  image_name    = "${local.image_name}:${var.image_tag}"
}

# The default compute service account has broad permissions, so the API gets its own.
resource "google_service_account" "api" {
  account_id   = "lean-canvas-api"
  display_name = "Lean Canvas API"

  depends_on = [google_project_service.main]
}

resource "google_service_account" "worker" {
  account_id   = "lean-canvas-worker"
  display_name = "Lean Canvas Worker"

  depends_on = [google_project_service.main]
}

# The Worker runs outside Google Cloud, so it needs a key to sign its requests for ID tokens.
resource "google_service_account_key" "main" {
  service_account_id = google_service_account.worker.name
}

resource "google_cloud_run_v2_service" "main" {
  name     = "lean-canvas-api"
  location = var.region

  # The Worker calls from the internet, so IAM rather than ingress keeps other callers from bypassing the WAF.
  ingress = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.api.email

    max_instance_request_concurrency = local.max_concurrent_requests

    scaling {
      min_instance_count = local.min_instances
      max_instance_count = local.max_instances
    }

    containers {
      image = local.image

      ports {
        container_port = local.container_port
      }

      resources {
        limits = {
          cpu    = local.cpu_limit
          memory = local.memory_limit
        }
        # Setting resources turns this off unless given, and the instance is then billed while it is idle.
        cpu_idle = true
      }

      env {
        name = "DATABASE_URL"

        value_source {
          secret_key_ref {
            secret = google_secret_manager_secret.database_url.secret_id
            # Pinned so that a new secret version rolls out a new revision.
            version = google_secret_manager_secret_version.database_url.version
          }
        }
      }

      env {
        name  = "OTEL_EXPORTER_OTLP_ENDPOINT"
        value = data.terraform_remote_state.cloud.outputs.otlp_endpoint
      }

      env {
        name = "OTEL_EXPORTER_OTLP_HEADERS"

        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.otlp_headers.secret_id
            version = google_secret_manager_secret_version.otlp_headers.version
          }
        }
      }

      env {
        name = "TURNSTILE_SECRET_KEY"

        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.turnstile_secret_key.secret_id
            version = google_secret_manager_secret_version.turnstile_secret_key.version
          }
        }
      }

      env {
        name  = "SMTP_HOST"
        value = var.smtp_host
      }

      env {
        name  = "SMTP_PORT"
        value = var.smtp_port
      }

      env {
        name  = "SMTP_USERNAME"
        value = var.smtp_username
      }

      env {
        name = "SMTP_PASSWORD"

        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.resend_api_key.secret_id
            version = google_secret_manager_secret_version.resend_api_key.version
          }
        }
      }

      env {
        name  = "MAIL_FROM"
        value = var.mail_from
      }

      env {
        name  = "APP_ORIGIN"
        value = var.app_origin
      }
    }
  }

  depends_on = [
    google_project_service.main,
    google_secret_manager_secret_iam_member.database_url,
    google_secret_manager_secret_iam_member.otlp_headers,
    google_secret_manager_secret_iam_member.turnstile_secret_key,
    google_secret_manager_secret_iam_member.resend_api_key,
  ]
}

resource "google_cloud_run_v2_service_iam_member" "main" {
  name     = google_cloud_run_v2_service.main.name
  location = google_cloud_run_v2_service.main.location
  role     = "roles/run.invoker"
  member   = google_service_account.worker.member
}
