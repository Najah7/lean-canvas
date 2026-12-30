# The API token comes from CLOUDFLARE_API_TOKEN so that it never lands in the repository.
provider "cloudflare" {}

# Terraform owns only the Worker itself. Its code is built from the Next.js app by OpenNext and
# deployed with wrangler, because the bundle changes with every release.
resource "cloudflare_worker" "main" {
  account_id = var.account_id
  name       = "lean-canvas"
  tags       = ["app=lean-canvas", "managed_by=terraform", "purpose=web"]

  # Temporary, until there is a domain: the WAF rules of a zone do not cover workers.dev.
  subdomain = {
    enabled          = true
    previews_enabled = false
  }

  observability = {
    enabled = true
  }
}

# resource "cloudflare_workers_custom_domain" "main" {
#   account_id = var.account_id
#   zone_id    = var.zone_id
#   hostname   = var.hostname
#   service    = cloudflare_worker.main.name
# }
