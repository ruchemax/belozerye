UPDATE book_documents
SET html = REPLACE(html,
  '<div class="land-record place-record no-newline-first" data-astro-cid-zcak6nys><section id="0005-0404" class="record place-record inline-place-source">',
  '<div class="land-record place-record" data-astro-cid-zcak6nys><section id="0005-0404" class="record place-record inline-place-source no-newline-first">')
WHERE book_id = '0005';
