ALTER TABLE destinations
  ADD INDEX destinations_public_name_idx (status, verification, name),
  ADD INDEX destinations_public_kind_name_idx (status, verification, kind, name),
  ADD INDEX destinations_public_price_idx (status, verification, ticket_price_idr),
  ADD INDEX destinations_public_duration_idx (status, verification, visit_duration_minutes);

ALTER TABLE analytics_events
  ADD INDEX analytics_events_recent_idx (created_at, event_type, category_slug, destination_id);
