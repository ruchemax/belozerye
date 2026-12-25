UPDATE mention_land_categories
SET display_period = '1622/23'
WHERE mention_id = '0005-0419-0002'
  AND position = 0
  AND code = 'monastery'
  AND label = 'Монастырская'
  AND display_period IS NULL;
