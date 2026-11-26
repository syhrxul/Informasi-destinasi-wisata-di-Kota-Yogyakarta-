import type { RowDataPacket } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { getCachedRead } from "@/lib/read-cache";
import { selectRecommendationIds, type TravelPreferences } from "@/lib/recommendations";

export type DestinationKind = "attraction" | "tourism_village";

export type DestinationCategory = {
  slug: string;
  name: string;
};

export type Destination = {
  id: string;
  slug: string;
  name: string;
  kind: DestinationKind;
  summary: string | null;
  description: string | null;
  address: string | null;
  photoUrls: string[];
  latitude: number | null;
  longitude: number | null;
  ticketPriceIdr: number | null;
  visitDurationMinutes: number | null;
  openingHours: Record<string, Array<{ open: string; close: string }>>;
  facilities: string[];
  accessibilityFeatures: string[];
  isAlternative: boolean;
  popularityLevel: "low" | "medium" | "high" | null;
  categories: DestinationCategory[];
};

interface DestinationRow extends RowDataPacket {
  id: string;
  slug: string;
  name: string;
  kind: DestinationKind;
  summary: string | null;
  description: string | null;
  address: string | null;
  photo_urls: unknown;
  latitude: string | null;
  longitude: string | null;
  ticket_price_idr: string | null;
  visit_duration_minutes: number | null;
  opening_hours: unknown;
  facilities: unknown;
  accessibility_features: unknown;
  is_alternative: number | boolean;
  popularity_level: "low" | "medium" | "high" | null;
  categories: unknown;
}

export type DestinationFilters = {
  q?: string;
  category?: string;
  kind?: DestinationKind;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  facility?: string;
  accessibility?: string;
  openNow?: boolean;
  page: number;
  limit: number;
};

const SELECT_DESTINATION = `
  SELECT
    d.id,
    d.slug,
    d.name,
    d.kind,
    d.summary,
    d.description,
    d.address,
    d.photo_urls,
    d.latitude,
    d.longitude,
    d.ticket_price_idr,
    d.visit_duration_minutes,
    d.opening_hours,
    d.facilities,
    d.accessibility_features,
    d.is_alternative,
    d.popularity_level,
    COALESCE(
      (
        SELECT JSON_ARRAYAGG(JSON_OBJECT('slug', c.slug, 'name', c.name))
        FROM destination_category_links AS link
        INNER JOIN destination_categories AS c ON c.id = link.category_id
        WHERE link.destination_id = d.id
      ),
      JSON_ARRAY()
    ) AS categories
  FROM destinations AS d
`;

function decodeJson<T>(value: unknown, fallback: T): T {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }

  return (value as T | null) ?? fallback;
}

function mapDestination(row: DestinationRow): Destination {
  const categories = decodeJson<DestinationCategory[]>(row.categories, []);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    summary: row.summary,
    description: row.description,
    address: row.address,
    photoUrls: decodeJson(row.photo_urls, []),
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    ticketPriceIdr: row.ticket_price_idr === null ? null : Number(row.ticket_price_idr),
    visitDurationMinutes: row.visit_duration_minutes,
    openingHours: decodeJson(row.opening_hours, {}),
    facilities: decodeJson(row.facilities, []),
    accessibilityFeatures: decodeJson(row.accessibility_features, []),
    isAlternative: Boolean(row.is_alternative),
    popularityLevel: row.popularity_level,
    categories,
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

function localDayAndTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const weekdays = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  const dayIndex = weekdays.indexOf(values.weekday.toLowerCase());

  return {
    today: weekdays[dayIndex],
    yesterday: weekdays[(dayIndex + 6) % weekdays.length],
    time: `${values.hour}:${values.minute}:${values.second}`,
  };
}

function openingNowFilter(openNow: boolean): { sql: string; values: string[] } {
  const { today, yesterday, time } = localDayAndTime();
  const todayPath = `$.${today}[*]`;
  const yesterdayPath = `$.${yesterday}[*]`;
  const knownToday = `JSON_CONTAINS_PATH(d.opening_hours, 'one', '$.${today}') = 1`;
  const knownYesterday = `JSON_CONTAINS_PATH(d.opening_hours, 'one', '$.${yesterday}') = 1`;
  const openToday = `EXISTS (
    SELECT 1
    FROM JSON_TABLE(d.opening_hours, '${todayPath}' COLUMNS (
      opens TIME PATH '$.open',
      closes TIME PATH '$.close'
    )) AS today_slot
    WHERE (today_slot.closes > today_slot.opens AND ? >= today_slot.opens AND ? < today_slot.closes)
       OR (today_slot.closes <= today_slot.opens AND (? >= today_slot.opens OR ? < today_slot.closes))
  )`;
  const openOvernightFromYesterday = `EXISTS (
    SELECT 1
    FROM JSON_TABLE(d.opening_hours, '${yesterdayPath}' COLUMNS (
      opens TIME PATH '$.open',
      closes TIME PATH '$.close'
    )) AS yesterday_slot
    WHERE yesterday_slot.closes <= yesterday_slot.opens AND ? < yesterday_slot.closes
  )`;

  if (openNow) {
    return {
      sql: `AND ((${knownToday} AND ${openToday}) OR (${knownYesterday} AND ${openOvernightFromYesterday}))`,
      values: [time, time, time, time, time],
    };
  }

  return {
    sql: `AND ${knownToday} AND ${knownYesterday} AND NOT (${openToday} OR ${openOvernightFromYesterday})`,
    values: [time, time, time, time, time],
  };
}

function buildWhere(filters: Omit<DestinationFilters, "page" | "limit">) {
  const clauses = ["d.status = 'published'", "d.verification = 'verified'"];
  const values: Array<string | number> = [];

  if (filters.q) {
    const search = `%${escapeLike(filters.q.trim())}%`;
    clauses.push("(d.name LIKE ? OR d.summary LIKE ? OR d.description LIKE ?)");
    values.push(search, search, search);
  }

  if (filters.category) {
    clauses.push(`EXISTS (
      SELECT 1 FROM destination_category_links AS filter_link
      INNER JOIN destination_categories AS filter_category ON filter_category.id = filter_link.category_id
      WHERE filter_link.destination_id = d.id AND filter_category.slug = ?
    )`);
    values.push(filters.category);
  }

  if (filters.kind) {
    clauses.push("d.kind = ?");
    values.push(filters.kind);
  }

  if (filters.location) {
    clauses.push("d.address LIKE ?");
    values.push(`%${escapeLike(filters.location.trim())}%`);
  }

  if (filters.minPrice !== undefined) {
    clauses.push("d.ticket_price_idr IS NOT NULL AND d.ticket_price_idr >= ?");
    values.push(filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    clauses.push("d.ticket_price_idr IS NOT NULL AND d.ticket_price_idr <= ?");
    values.push(filters.maxPrice);
  }

  if (filters.facility) {
    clauses.push("JSON_CONTAINS(d.facilities, JSON_QUOTE(?), '$') = 1");
    values.push(filters.facility);
  }

  if (filters.accessibility) {
    clauses.push("JSON_CONTAINS(d.accessibility_features, JSON_QUOTE(?), '$') = 1");
    values.push(filters.accessibility);
  }

  if (filters.openNow !== undefined) {
    const openingFilter = openingNowFilter(filters.openNow);
    clauses.push(openingFilter.sql.slice(4));
    values.push(...openingFilter.values);
  }

  return {
    sql: clauses.join(" AND "),
    values,
  };
}

export async function listDestinations(filters: DestinationFilters) {
  return getCachedRead(`directory:${JSON.stringify(filters)}`, async () => {
    const where = buildWhere(filters);
    const pool = getDatabasePool();
    const [countRows] = await pool.execute<(RowDataPacket & { total: number })[]>(
      `SELECT COUNT(*) AS total FROM destinations AS d WHERE ${where.sql}`,
      where.values,
    );
    const offset = (filters.page - 1) * filters.limit;
    const [rows] = await pool.execute<DestinationRow[]>(
      `${SELECT_DESTINATION} WHERE ${where.sql} ORDER BY d.name ASC LIMIT ? OFFSET ?`,
      [...where.values, filters.limit, offset],
    );

    return {
      items: rows.map(mapDestination),
      page: filters.page,
      limit: filters.limit,
      total: Number(countRows[0].total),
    };
  });
}

export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  return getCachedRead(`destination:${slug}`, async () => {
    const [rows] = await getDatabasePool().execute<DestinationRow[]>(
      `${SELECT_DESTINATION}
       WHERE d.slug = ? AND d.status = 'published' AND d.verification = 'verified'
       LIMIT 1`,
      [slug],
    );

    return rows[0] ? mapDestination(rows[0]) : null;
  });
}

export async function findRecommendationCandidates(input: TravelPreferences, limit: number): Promise<Destination[]> {
  const cacheKey = `recommendation:${JSON.stringify({
    interests: [...input.interests].sort(),
    maxBudgetIdr: input.maxBudgetIdr,
    maxDurationMinutes: input.maxDurationMinutes,
    accessibilityRequirements: [...input.accessibilityRequirements].sort(),
    limit,
  })}`;
  return getCachedRead(cacheKey, async () => {
    const interestPlaceholders = input.interests.map(() => "?").join(", ");
    const pool = getDatabasePool();
    const filters = [
      "d.status = 'published'",
      "d.verification = 'verified'",
      "(d.ticket_price_idr IS NULL OR d.ticket_price_idr <= ?)",
      "(d.visit_duration_minutes IS NULL OR d.visit_duration_minutes <= ?)",
      `(NOT EXISTS (SELECT 1 FROM destination_category_links AS any_link WHERE any_link.destination_id = d.id) OR EXISTS (
        SELECT 1 FROM destination_category_links AS match_link
        INNER JOIN destination_categories AS match_category ON match_category.id = match_link.category_id
        WHERE match_link.destination_id = d.id
          AND match_category.slug IN (${interestPlaceholders})
      ))`,
    ];
    const values: Array<string | number> = [
      ...input.interests,
      input.maxBudgetIdr,
      input.maxDurationMinutes,
      ...input.interests,
    ];

    if (input.accessibilityRequirements.length > 0) {
      filters.push("NOT EXISTS (SELECT 1 FROM JSON_TABLE(CAST(? AS JSON), '$[*]' COLUMNS (requirement varchar(80) PATH '$')) AS required_feature WHERE JSON_CONTAINS(d.accessibility_features, JSON_QUOTE(required_feature.requirement), '$') = 0)");
      values.push(JSON.stringify(input.accessibilityRequirements));
    }

    const [rows] = await pool.execute<(RowDataPacket & {
      id: string;
      slug: string;
      name: string;
      kind: DestinationKind;
      ticket_price_idr: string | null;
      visit_duration_minutes: number | null;
      is_alternative: number | boolean;
      matching_interest_count: number | string;
    })[]>(
      `SELECT d.id, d.slug, d.name, d.kind, d.ticket_price_idr,
              d.visit_duration_minutes, d.is_alternative,
              (SELECT COUNT(*)
               FROM destination_category_links AS score_link
               INNER JOIN destination_categories AS score_category ON score_category.id = score_link.category_id
               WHERE score_link.destination_id = d.id
                 AND score_category.slug IN (${interestPlaceholders})) AS matching_interest_count
       FROM destinations AS d
       WHERE ${filters.join(" AND ")}
       ORDER BY d.name ASC`,
      values,
    );

    const candidates = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      kind: row.kind,
      ticketPriceIdr: row.ticket_price_idr === null ? null : Number(row.ticket_price_idr),
      visitDurationMinutes: row.visit_duration_minutes,
      isAlternative: Boolean(row.is_alternative),
      matchingInterestCount: Number(row.matching_interest_count),
    }));
    const selectedIds = selectRecommendationIds(candidates, input, limit);
    if (!selectedIds.length) return [];

    const selectedPlaceholders = selectedIds.map(() => "?").join(", ");
    const [details] = await pool.execute<DestinationRow[]>(
      `${SELECT_DESTINATION}
       WHERE d.id IN (${selectedPlaceholders})
         AND d.status = 'published' AND d.verification = 'verified'`,
      selectedIds,
    );
    const byId = new Map(details.map((row) => [row.id, mapDestination(row)]));
    return selectedIds.map((id) => byId.get(id)).filter((item): item is Destination => item !== undefined);
  });
}
