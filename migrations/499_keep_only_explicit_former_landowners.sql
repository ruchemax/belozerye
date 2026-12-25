-- Leave earlier ownership only in the entries that state it.
WITH adjacent_entries(first_id, last_id) AS (
  VALUES
    ('0005-0213', '0005-0218'),
    ('0005-0220', '0005-0225'),
    ('0005-0232', '0005-0238'),
    ('0005-0241', '0005-0246'),
    ('0005-0248', '0005-0250'),
    ('0005-0259', '0005-0260'),
    ('0005-0262', '0005-0265'),
    ('0005-0267', '0005-0273'),
    ('0005-0281', '0005-0281'),
    ('0005-0286', '0005-0289'),
    ('0005-0308', '0005-0312'),
    ('0005-0314', '0005-0315')
)
DELETE FROM mention_land_categories
WHERE code = 'landowner'
  AND display_period = 'до 1626/27'
  AND mention_id IN (
    SELECT mentions.id
    FROM mentions
    JOIN adjacent_entries ON mentions.fragment_id BETWEEN adjacent_entries.first_id AND adjacent_entries.last_id
  );
