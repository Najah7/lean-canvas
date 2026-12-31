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

# What the API sends its logs and traces with. It can write to this stack and nothing else.
resource "grafana_cloud_access_policy" "main" {
  name         = "lean-canvas-api"
  display_name = "Lean Canvas API"
  region       = grafana_cloud_stack.main.region_slug
  scopes       = ["logs:write", "traces:write"]

  realm {
    type       = "stack"
    identifier = grafana_cloud_stack.main.id
  }
}

resource "grafana_cloud_access_policy_token" "main" {
  name             = "lean-canvas-api"
  region           = grafana_cloud_stack.main.region_slug
  access_policy_id = grafana_cloud_access_policy.main.policy_id
}
