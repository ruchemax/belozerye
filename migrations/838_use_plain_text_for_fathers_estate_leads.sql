UPDATE book_documents
SET html = replace(
  html,
  '<span style="font-weight: 400 !important; font-size: 1rem !important;">отца ево поместье',
  '<span class="plain-heading-text">отца ево поместье'
)
WHERE book_id = '0005';
