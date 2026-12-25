UPDATE fragments
SET raw_json = json_set(
  raw_json,
  '$.editorial_note.source_label', 'Акты, относящиеся до гражданской расправы Древней России. Киев, 1860. Т. I. № 63. С. 115–116',
  '$.editorial_note.source_url', 'https://djvu.online/file/5tBMUhbyw3GDQ#:~:text=63.%20%D0%9F%D0%BE%20%D0%A6%D0%B0%D1%80%D0%B5%D0%B2%D1%83%20%D0%B8%20%D0%92.%20%D0%9A%D0%BD%D1%8F%D0%B7%D1%8F%20%D1%81%D0%BB%D0%BE%D0%B2%D1%83%20%D0%98%D0%B2%D0%B0%D0%BD%D0%B0%20%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D1%8C'
)
WHERE book_id = '0005'
  AND id IN ('0005-0332', '0005-0419')
  AND json_type(raw_json, '$.editorial_note') = 'object';
