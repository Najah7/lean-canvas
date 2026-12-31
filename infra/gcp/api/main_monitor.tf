# There is no notification channel yet, so incidents are only listed in the console.
resource "google_monitoring_alert_policy" "server_errors" {
  display_name = "${google_cloud_run_v2_service.main.name}: server errors"
  combiner     = "OR"
  user_labels  = local.labels

  conditions {
    display_name = "5xx responses"

    condition_threshold {
      filter          = "${local.metric_filter} AND metric.type = \"run.googleapis.com/request_count\" AND metric.labels.response_code_class = \"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = local.max_server_errors
      duration        = "0s"

      aggregations {
        alignment_period     = local.alert_window
        per_series_aligner   = "ALIGN_DELTA"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }

  depends_on = [google_project_service.main]
}

resource "google_monitoring_alert_policy" "latency" {
  display_name = "${google_cloud_run_v2_service.main.name}: slow requests"
  combiner     = "OR"
  user_labels  = local.labels

  conditions {
    display_name = "95th percentile request latency"

    condition_threshold {
      filter          = "${local.metric_filter} AND metric.type = \"run.googleapis.com/request_latencies\""
      comparison      = "COMPARISON_GT"
      threshold_value = local.max_latency_ms
      duration        = local.alert_window

      aggregations {
        alignment_period     = local.alert_window
        per_series_aligner   = "ALIGN_DELTA"
        cross_series_reducer = "REDUCE_PERCENTILE_95"
      }
    }
  }

  depends_on = [google_project_service.main]
}

resource "google_monitoring_alert_policy" "memory" {
  display_name = "${google_cloud_run_v2_service.main.name}: high memory usage"
  combiner     = "OR"
  user_labels  = local.labels

  conditions {
    display_name = "Memory utilization"

    condition_threshold {
      filter          = "${local.metric_filter} AND metric.type = \"run.googleapis.com/container/memory/utilizations\""
      comparison      = "COMPARISON_GT"
      threshold_value = local.max_memory_utilization
      duration        = local.alert_window

      aggregations {
        alignment_period     = local.alert_window
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
    }
  }

  depends_on = [google_project_service.main]
}
