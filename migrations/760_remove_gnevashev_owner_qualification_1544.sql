UPDATE supplementary_place_mentions
SET land_owner = 'монастырь Воронина пустыня'
WHERE evidence_year = '1544'
  AND place_id IN ('00484', '00485', '00486')
  AND land_owner = 'монастырь Воронина пустыня (отписано у Третьяка Гневашева)';
