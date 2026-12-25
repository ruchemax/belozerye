INSERT INTO mention_land_category_owners
  (mention_id, land_category_position, land_owner_id, position)
SELECT category.mention_id, category.position, owner.id, 0
FROM mention_land_categories AS category
JOIN land_owners AS owner ON owner.name = 'Монастырь Воронина пустыня'
WHERE category.mention_id = '0005-0203-0001' AND category.code = 'monastery';
