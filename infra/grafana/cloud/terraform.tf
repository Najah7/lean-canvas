terraform {
  required_version = "~> 1.14"

  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "~> 5.3"
    }
  }

  backend "gcs" {
    bucket = "lean-canvas-terraform-state"
    prefix = "cloud"
  }
}
