UPDATE book_documents
SET html = replace(
  html,
  '<strong class="person-name">Ульянка Михайлова</strong> дочь Дмитреевская',
  '<strong class="person-name">Ульянка Михайлова дочь Дмитреевская</strong>'
)
WHERE book_id = '0003';
