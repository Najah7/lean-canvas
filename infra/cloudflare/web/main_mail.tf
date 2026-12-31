# The records that Resend asks for, so that the API can send mail from the domain.
locals {
  # Q: Why 1
  # A: Cloudflare reads it as an automatic TTL, which is what Resend asks for.
  mail_record_ttl = 1

  # DNS records take no tags on the Free plan, so the labels go in the comment.
  mail_record_comment = "app=lean-canvas, managed_by=terraform, purpose=web"

  # Keyed by the name under the domain.
  mail_records = {
    "resend._domainkey" = {
      type = "TXT"
      # Cloudflare expects the content of a TXT record in quotes.
      content = "\"${var.resend_dkim_record}\""
    }
    # Resend keeps the SPF and bounce records behind the two CNAMEs, so it can change them without a change here.
    "send" = {
      type    = "CNAME"
      content = "send.forge.rmta.net"
    }
    "rsend" = {
      type = "CNAME"
      # apne1 is Tokyo, the region of the domain in Resend.
      content = "rsend-apne1.forge.rmta.net"
    }
  }
}

resource "cloudflare_dns_record" "mail" {
  for_each = local.mail_records

  zone_id = data.cloudflare_zone.main.zone_id
  name    = "${each.key}.${var.hostname}"
  type    = each.value.type
  content = each.value.content
  proxied = false
  ttl     = local.mail_record_ttl
  comment = local.mail_record_comment
}

moved {
  from = cloudflare_dns_record.mail_dkim
  to   = cloudflare_dns_record.mail["resend._domainkey"]
}
