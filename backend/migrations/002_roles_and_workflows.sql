CREATE TABLE IF NOT EXISTS users (
  id char(36) NOT NULL DEFAULT (UUID()),
  full_name varchar(160) NOT NULL,
  email varchar(254) NOT NULL,
  password_salt varbinary(16) NOT NULL,
  password_hash varbinary(64) NOT NULL,
  role enum('tourist', 'destination_manager', 'tourism_officer', 'tourism_head', 'system_admin') NOT NULL,
  status enum('active', 'disabled') NOT NULL DEFAULT 'active',
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_unique (email),
  KEY users_role_status_idx (role, status),
  CONSTRAINT users_full_name_not_blank CHECK (length(trim(full_name)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS user_sessions (
  id char(36) NOT NULL DEFAULT (UUID()),
  user_id char(36) NOT NULL,
  token_hash char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  expires_at timestamp NOT NULL,
  revoked_at timestamp NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY user_sessions_token_hash_unique (token_hash),
  KEY user_sessions_user_expiry_idx (user_id, expires_at),
  CONSTRAINT user_sessions_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS destination_manager_assignments (
  user_id char(36) NOT NULL,
  destination_id char(36) NOT NULL,
  assigned_by_user_id char(36) NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, destination_id),
  KEY destination_manager_assignments_destination_idx (destination_id, user_id),
  CONSTRAINT destination_manager_assignments_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT destination_manager_assignments_destination_fk
    FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE,
  CONSTRAINT destination_manager_assignments_assigned_by_fk
    FOREIGN KEY (assigned_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS destination_change_requests (
  id char(36) NOT NULL DEFAULT (UUID()),
  destination_id char(36) NULL,
  request_kind enum('create', 'update') NOT NULL,
  proposed_data json NOT NULL,
  status enum('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  submitted_by_user_id char(36) NOT NULL,
  reviewed_by_user_id char(36) NULL,
  review_note varchar(1000) NULL,
  submitted_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at timestamp NULL,
  PRIMARY KEY (id),
  KEY destination_change_requests_status_date_idx (status, submitted_at),
  KEY destination_change_requests_submitter_idx (submitted_by_user_id, submitted_at),
  CONSTRAINT destination_change_requests_destination_fk
    FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL,
  CONSTRAINT destination_change_requests_submitter_fk
    FOREIGN KEY (submitted_by_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT destination_change_requests_reviewer_fk
    FOREIGN KEY (reviewed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS itineraries (
  id char(36) NOT NULL DEFAULT (UUID()),
  owner_user_id char(36) NOT NULL,
  title varchar(160) NOT NULL,
  start_date date NULL,
  end_date date NULL,
  daily_budget_idr int unsigned NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY itineraries_owner_updated_idx (owner_user_id, updated_at),
  CONSTRAINT itineraries_owner_fk FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT itineraries_title_not_blank CHECK (length(trim(title)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS itinerary_stops (
  itinerary_id char(36) NOT NULL,
  destination_id char(36) NOT NULL,
  sequence_number smallint unsigned NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (itinerary_id, destination_id),
  KEY itinerary_stops_order_idx (itinerary_id, sequence_number),
  CONSTRAINT itinerary_stops_itinerary_fk
    FOREIGN KEY (itinerary_id) REFERENCES itineraries(id) ON DELETE CASCADE,
  CONSTRAINT itinerary_stops_destination_fk
    FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE RESTRICT,
  CONSTRAINT itinerary_stops_sequence_positive CHECK (sequence_number > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS analytics_events (
  id bigint unsigned NOT NULL AUTO_INCREMENT,
  event_type enum('search', 'recommendation') NOT NULL,
  user_id char(36) NULL,
  category_slug varchar(120) NULL,
  destination_id char(36) NULL,
  kind_snapshot enum('attraction', 'tourism_village') NULL,
  alternative_snapshot boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY analytics_events_type_date_idx (event_type, created_at),
  KEY analytics_events_category_date_idx (category_slug, created_at),
  KEY analytics_events_destination_date_idx (destination_id, created_at),
  CONSTRAINT analytics_events_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT analytics_events_destination_fk FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id bigint unsigned NOT NULL AUTO_INCREMENT,
  actor_user_id char(36) NULL,
  action varchar(100) NOT NULL,
  entity_type varchar(80) NOT NULL,
  entity_id char(36) NULL,
  metadata json NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY audit_logs_actor_date_idx (actor_user_id, created_at),
  KEY audit_logs_entity_idx (entity_type, entity_id, created_at),
  CONSTRAINT audit_logs_actor_fk FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS map_integrations (
  provider enum('google_maps', 'mapbox') NOT NULL,
  encrypted_api_key varbinary(255) NOT NULL,
  nonce binary(12) NOT NULL,
  auth_tag binary(16) NOT NULL,
  updated_by_user_id char(36) NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (provider),
  CONSTRAINT map_integrations_updated_by_fk
    FOREIGN KEY (updated_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
