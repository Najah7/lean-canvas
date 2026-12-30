terraform {
  required_version = "~> 1.14"

  required_providers {
    neon = {
      source  = "kislerdm/neon"
      version = "~> 0.18.0"
    }
  }

  backend "gcs" {
    bucket = "lean-canvas-terraform-state"
    prefix = "database"
  }
}
