-- Enable PostgreSQL trigram extension for fast prefix, substring, and fuzzy autocomplete
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- GIN trigram index accelerating ILIKE and similarity() queries on event venues/cities
CREATE INDEX IF NOT EXISTS events_venue_trgm_idx ON events USING gin (venue gin_trgm_ops);
