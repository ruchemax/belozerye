UPDATE book_documents
SET html = REPLACE(html,
  '<span id="0005-0202-place-023">Под погостом Шогубоцкое,</span>',
  '<span id="0005-0202-place-023">Под погостом Шогубоцкое [Шугобоцкое],</span>')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Под погостом Шогубоцкое [Шугобоцкое]'
WHERE id = '0005-0403-0001' AND place_id = '00397';
