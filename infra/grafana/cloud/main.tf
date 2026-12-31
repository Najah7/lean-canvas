# The token comes from GRAFANA_CLOUD_ACCESS_POLICY_TOKEN so that it stays out of tfvars.
provider "grafana" {}

# There is no argument for the plan: a stack gets the plan of its organization.
resource "grafana_cloud_stack" "main" {
  name        = var.stack_slug
  slug        = var.stack_slug
  region_slug = var.region_slug

  labels = {
    app        = "lean-canvas"
    managed_by = "terraform"
    purpose    = "observability"
  }

  delete_protection = true

  lifecycle {
    prevent_destroy = true
  }
}
