UPDATE book_documents
SET html = replace(
  html,
  'Ульянка Михайлова дочь Дмитреевская</strong> жена Стенина',
  'Ульянка Михайлова дочь Дмитреевская</strong> жена <strong class="person-name">Стенина</strong>'
)
WHERE book_id = '0003';
