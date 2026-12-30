# The API key comes from NEON_API_KEY so that it stays out of tfvars.
provider "neon" {}

locals {
  # Q: Why 19
  # A: The same major version as the local database in compose.yaml. Neon would otherwise default to an older one.
  pg_version = 19

  # Q: Why 21600
  # A: Six hours is the Free plan maximum; the provider default of one day is rejected.
  history_retention_seconds = 21600
}

resource "neon_project" "main" {
  name                      = "lean-canvas"
  org_id                    = var.neon_org_id
  region_id                 = var.neon_region_id
  pg_version                = local.pg_version
  history_retention_seconds = local.history_retention_seconds

  branch {
    name          = "production"
    database_name = "lean_canvas"
    role_name     = "lean_canvas"
  }

  lifecycle {
    prevent_destroy = true
  }
}
