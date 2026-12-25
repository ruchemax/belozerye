const records = [
  ["00397", "0005-0219", "селе в Шугоболе"],
  ["00399", "0005-0221", "деревне в Болшом Дворе"],
  ["00400", "0005-0222", "деревне Шелаеве"],
  ["00407", "0005-0247", "деревню Лаптева", "probable",
    "Предположительное соответствие. В книге есть одноимённая деревня в Череповской волости."],
  ["00336", "0005-0247", "Борисове"],
  ["00332", "0005-0251", "деревни Баскаковы"],
  ["00403", "0005-0329", "Жидиховы", "probable",
    "Предположительное соответствие. В обеих записях назван Мишка Данилов в митрополичьей вотчине."],
  ["00404", "0005-0329", "деревню Сандолову"],
  ["00405", "0005-0329", "Плоские"],
  ["00397", "0005-0330", "деревни Шугободи"],
  ["00406", "0005-0330", "Пронины Горки"],
  ["00409", "0005-0331", "Подсосенному"]
];

export function up(db) {
  const fragmentExists = db.prepare("SELECT 1 FROM fragments WHERE id = ? AND book_id = '0005'");
  const existing = db.prepare("SELECT 1 FROM mentions WHERE place_id = ? AND fragment_id = ?");
  const targetMention = db.prepare(`
    SELECT m.id FROM mentions m JOIN fragments f ON f.id = m.fragment_id
    WHERE m.place_id = ? AND f.book_id = '0005' ORDER BY f.position DESC LIMIT 1
  `);
  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('mentions', ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `);
  const insertMention = db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability, match_reason)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const copyAdministrativeUnit = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    SELECT ?, administrative_unit_id, context_key, display_label
    FROM mention_administrative_units WHERE mention_id = ?
  `);
  const copyLandCategory = db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
    SELECT ?, position, code, label, display_period
    FROM mention_land_categories WHERE mention_id = ?
  `);

  for (const [placeId, fragmentId, sourceName, reliability = "exact", reason = null] of records) {
    if (!fragmentExists.get(fragmentId)) throw new Error("Missing book fragment " + fragmentId);
    if (existing.get(placeId, fragmentId)) continue;
    const sourceMentionId = targetMention.get(placeId)?.id;
    if (!sourceMentionId) throw new Error("Missing source context for place " + placeId);
    const number = reserveNumber.get(fragmentId).last_number;
    if (number > 9999) throw new Error("Mention sequence exhausted for " + fragmentId);
    const mentionId = fragmentId + "-" + String(number).padStart(4, "0");
    insertMention.run(mentionId, placeId, fragmentId, sourceName, reliability, reason);
    copyAdministrativeUnit.run(mentionId, sourceMentionId);
    copyLandCategory.run(mentionId, sourceMentionId);
  }
}
