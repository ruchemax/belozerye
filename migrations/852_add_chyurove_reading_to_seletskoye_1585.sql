UPDATE book_documents
SET html = replace(
  html,
  'Деревня Селецкое на речке на Черове</a>',
  'Деревня Селецкое на речке на Черове [Чюрове]</a>'
)
WHERE book_id = '0003';

UPDATE mentions
SET source_name = 'Деревня Селецкое на речке на Черове [Чюрове]'
WHERE id = '0003-0028-0001' AND place_id = '00102'
  AND source_name = 'Деревня Селецкое на речке на Черове';
