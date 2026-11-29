SELECT t.id, t.cheese_id, t.tasted_on, t.rating, t.notes, t.price, t.where_bought, t.created_at
FROM tasting t
WHERE t.cheese_id = :cheeseId
ORDER BY t.tasted_on DESC, t.created_at DESC
