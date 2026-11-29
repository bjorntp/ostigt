SELECT t.id, t.cheese_id, t.tasted_on, t.rating, t.notes, t.price, t.where_bought, t.created_at
FROM tasting t
         JOIN cheese c ON c.id = t.cheese_id
WHERE t.id = :id
  AND c.owner_id = :ownerId
