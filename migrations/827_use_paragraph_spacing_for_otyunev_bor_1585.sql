UPDATE book_documents
SET html = replace(
  html,
  '<section class="land-record place-record" id="0003-0079"',
  '<section class="land-record place-record inline-paragraph" id="0003-0079"'
)
WHERE book_id = '0003';
