UPDATE fragments
SET raw_json = json_set(raw_json, '$.source_context_heading_id', '0005-0201-place-050')
WHERE book_id = '0005' AND id = '0005-0420' AND source_heading_id = '0005-0420-mention';
