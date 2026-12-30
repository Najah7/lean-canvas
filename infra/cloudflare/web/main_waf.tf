# The Free plan allows 5 custom rules and 1 rate limiting rule in a zone.
locals {
  # Q: Why 10
  # A: It is the only period and timeout the Free plan allows.
  rate_limit_seconds = 10

  # Q: Why 50
  # A: A screen calls the API a few times, so only a script reaches this within the period.
  rate_limit_requests = 50
}

resource "cloudflare_ruleset" "firewall_custom" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = "lean-canvas-custom"
  kind    = "zone"
  phase   = "http_request_firewall_custom"

  rules = [{
    ref         = "block_scanners"
    description = "Block probes for files the app never serves"
    expression  = "ends_with(http.request.uri.path, \".php\") or (starts_with(http.request.uri.path, \"/.\") and not starts_with(http.request.uri.path, \"/.well-known/\"))"
    action      = "block"
  }]
}

resource "cloudflare_ruleset" "rate_limit" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = "lean-canvas-rate-limit"
  kind    = "zone"
  phase   = "http_ratelimit"

  rules = [{
    ref         = "limit_api"
    description = "Limit the requests of one address to the API"
    expression  = "starts_with(http.request.uri.path, \"/api/\")"
    action      = "block"
    ratelimit = {
      # The API requires the data center to be counted along with the address.
      characteristics     = ["cf.colo.id", "ip.src"]
      period              = local.rate_limit_seconds
      requests_per_period = local.rate_limit_requests
      mitigation_timeout  = local.rate_limit_seconds
    }
  }]
}
