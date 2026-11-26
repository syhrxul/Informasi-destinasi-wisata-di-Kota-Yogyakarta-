CREATE TABLE IF NOT EXISTS destinations (
  id char(36) NOT NULL DEFAULT (UUID()),
  slug varchar(160) NOT NULL,
  name varchar(200) NOT NULL,
  kind enum('attraction', 'tourism_village') NOT NULL DEFAULT 'attraction',
  summary varchar(500) NULL,
  description text NULL,
  address varchar(500) NULL,
  photo_urls json NOT NULL,
  latitude decimal(10, 8) NULL,
  longitude decimal(11, 8) NULL,
  ticket_price_idr int unsigned NULL,
  visit_duration_minutes smallint unsigned NULL,
  opening_hours json NOT NULL,
  facilities json NOT NULL,
  accessibility_features json NOT NULL,
  is_alternative boolean NOT NULL DEFAULT false,
  popularity_level enum('low', 'medium', 'high') NULL,
  status enum('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
  verification enum('unverified', 'pending', 'verified', 'changes_requested') NOT NULL DEFAULT 'unverified',
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY destinations_slug_unique (slug),
  KEY destinations_published_idx (status, name),
  KEY destinations_kind_status_idx (kind, status),
  CONSTRAINT destinations_name_not_blank CHECK (length(trim(name)) > 0),
  CONSTRAINT destinations_slug_not_blank CHECK (length(trim(slug)) > 0),
  CONSTRAINT destinations_latitude_range CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CONSTRAINT destinations_longitude_range CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
  CONSTRAINT destinations_coordinates_complete CHECK ((latitude IS NULL) = (longitude IS NULL)),
  CONSTRAINT destinations_visit_duration_positive CHECK (visit_duration_minutes IS NULL OR visit_duration_minutes > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS destination_categories (
  id char(36) NOT NULL DEFAULT (UUID()),
  slug varchar(120) NOT NULL,
  name varchar(120) NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY destination_categories_slug_unique (slug),
  UNIQUE KEY destination_categories_name_unique (name),
  CONSTRAINT destination_categories_name_not_blank CHECK (length(trim(name)) > 0),
  CONSTRAINT destination_categories_slug_not_blank CHECK (length(trim(slug)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS destination_category_links (
  destination_id char(36) NOT NULL,
  category_id char(36) NOT NULL,
  PRIMARY KEY (destination_id, category_id),
  KEY destination_category_links_category_idx (category_id, destination_id),
  CONSTRAINT destination_category_links_destination_fk
    FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE,
  CONSTRAINT destination_category_links_category_fk
    FOREIGN KEY (category_id) REFERENCES destination_categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
