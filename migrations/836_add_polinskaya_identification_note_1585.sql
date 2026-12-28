UPDATE fragments
SET raw_json = json_set(
  raw_json,
  '$.editorial_note',
  json_object(
    'text',
    'Сопоставление д. Полинской с д. Горкой предполагается на основании соседних деревень в тексте и положения д. Горки вблизи верховьев ручья Полинского на Семитопографической карте Новгородской губернии Безкорниловича (1847 г.)'
  )
)
WHERE id = '0003-0065' AND book_id = '0003'
  AND EXISTS (
    SELECT 1 FROM mentions WHERE fragment_id = fragments.id AND place_id = '00506'
  );
