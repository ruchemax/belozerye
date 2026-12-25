INSERT INTO mention_land_categories (mention_id, position, code, label)
SELECT '0005-0234-0001', 1, 'church', 'Церковная'
WHERE NOT EXISTS (
  SELECT 1 FROM mention_land_categories
  WHERE mention_id = '0005-0234-0001' AND code = 'church'
);
