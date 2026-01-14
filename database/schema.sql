-- Create database (run this separately if needed)
-- CREATE DATABASE Piaxis_local;

-- Connect to Piaxis_local database before running this script

-- Create details table
CREATE TABLE IF NOT EXISTS details (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    tags VARCHAR(500),
    description TEXT
);

-- Create detail_usage_rules table
CREATE TABLE IF NOT EXISTS detail_usage_rules (
    id SERIAL PRIMARY KEY,
    detail_id INTEGER NOT NULL,
    host_element VARCHAR(255) NOT NULL,
    adjacent_element VARCHAR(255) NOT NULL,
    exposure VARCHAR(100) NOT NULL,
    FOREIGN KEY (detail_id) REFERENCES details(id) ON DELETE CASCADE
);

-- Insert seed data for details table
INSERT INTO details (id, title, category, tags, description) VALUES
(1, 'External Wall – Slab Junction Waterproofing', 'Wall', 'wall,slab,waterproofing,external', 'Waterproof membrane continuity at external wall and slab junction'),
(2, 'Window Sill Detail with Drip', 'Window', 'window,sill,drip,external', 'External window sill detail with drip groove'),
(3, 'Internal Wall – Floor Junction', 'Wall', 'wall,floor,internal', 'Junction detail between internal wall and finished floor')
ON CONFLICT (id) DO NOTHING;

-- Insert seed data for detail_usage_rules table
INSERT INTO detail_usage_rules (id, detail_id, host_element, adjacent_element, exposure) VALUES
(1, 1, 'External Wall', 'Slab', 'External'),
(2, 2, 'Window', 'External Wall', 'External'),
(3, 3, 'Internal Wall', 'Floor', 'Internal')
ON CONFLICT (id) DO NOTHING;

-- Reset sequences to avoid conflicts with future inserts
SELECT setval('details_id_seq', (SELECT MAX(id) FROM details));
SELECT setval('detail_usage_rules_id_seq', (SELECT MAX(id) FROM detail_usage_rules));

-- Create indexes for better search performance
CREATE INDEX IF NOT EXISTS idx_details_title ON details(title);
CREATE INDEX IF NOT EXISTS idx_details_tags ON details(tags);
CREATE INDEX IF NOT EXISTS idx_details_description ON details(description);
CREATE INDEX IF NOT EXISTS idx_detail_usage_rules_detail_id ON detail_usage_rules(detail_id);
CREATE INDEX IF NOT EXISTS idx_detail_usage_rules_context ON detail_usage_rules(host_element, adjacent_element, exposure);
