UPDATE book_documents
SET html = REPLACE(
  REPLACE(
    html,
    'id="0005-0322-title" class="place-title" data-astro-cid-zcak6nys>Большой Двор</span>',
    'id="0005-0322-title" class="place-title" data-astro-cid-zcak6nys>Болшой Двор</span>'
  ),
  'href="#0005-0322-heading" class="contents-link" data-astro-cid-zcak6nys>Большой Двор</a>',
  'href="#0005-0322-heading" class="contents-link" data-astro-cid-zcak6nys>Болшой Двор</a>'
)
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Болшой Двор'
WHERE id = '0005-0322-0001' AND place_id = '00399';
