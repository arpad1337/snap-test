 locals {
  # Lambda App Subnets (Private)
  app_subnets = {
    "eu-central-1a" = "10.0.1.0/24"
    "eu-central-1b" = "10.0.2.0/24"
  }

  # RDS Data Subnets (Private)
  data_subnets = {
    "eu-central-1a" = "10.0.3.0/24"
    "eu-central-1b" = "10.0.4.0/24"
  }

  common_tags = {
    Project     = "dns-detectives"
    Environment = "production"
    ManagedBy   = "terraform"
  }
}