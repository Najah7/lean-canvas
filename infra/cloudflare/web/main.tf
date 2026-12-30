# The API token comes from CLOUDFLARE_API_TOKEN so that it never lands in the repository.
provider "cloudflare" {}

# Terraform owns only the Worker itself. Its code is built from the Next.js app by OpenNext and
# deployed with wrangler, because the bundle changes with every release.
resource "cloudflare_worker" "main" {
  account_id = var.account_id
  name       = "lean-canvas"
  tags       = ["app=lean-canvas", "managed_by=terraform", "purpose=web"]

  # The WAF rules of the zone do not cover workers.dev, so it would be a way around them.
  subdomain = {
    enabled          = false
    previews_enabled = false
  }

  observability = {
    enabled = true
  }
}

# The zone was added outside Terraform, together with the registration of the domain.
data "cloudflare_zone" "main" {
  filter = {
    name = var.hostname
    account = {
      id = var.account_id
    }
  }
}

resource "cloudflare_workers_custom_domain" "main" {
  account_id = var.account_id
  zone_id    = data.cloudflare_zone.main.zone_id
  hostname   = var.hostname
  service    = cloudflare_worker.main.name
}

# The session cookie must not travel over plain HTTP.
resource "cloudflare_zone_setting" "always_use_https" {
  zone_id    = data.cloudflare_zone.main.zone_id
  setting_id = "always_use_https"
  value      = "on"
}
