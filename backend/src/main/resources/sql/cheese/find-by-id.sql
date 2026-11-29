SELECT id, owner_id, name, producer, origin, milk, age_months, would_buy_again, created_at, updated_at
FROM cheese
WHERE id = :id
  AND owner_id = :ownerId
