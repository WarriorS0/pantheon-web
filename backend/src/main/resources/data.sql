-- Seed data. Explicit ids + INSERT OR IGNORE so restarting the server
-- does not duplicate rows.

INSERT OR IGNORE INTO cards (id, name, attack, hit_points, rarity, image_url, description) VALUES
    (1, 'World Wide Web',       3, 5, 1, NULL, 'Tim Berners-Lee links the world, one hyperlink at a time.'),
    (2, 'Smartphone',           4, 3, 2, NULL, 'A whole computer in your pocket.'),
    (3, 'CRISPR-Cas9',          6, 4, 3, NULL, 'Genome editing with molecular scissors.'),
    (4, 'mRNA Vaccine',         5, 6, 3, NULL, 'Teaching cells to fight back in record time.'),
    (5, 'Reusable Rocket',      7, 5, 4, NULL, 'What goes up can now come back down.');
