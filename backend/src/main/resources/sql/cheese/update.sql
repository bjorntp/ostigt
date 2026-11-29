UPDATE cheese
SET name            = :name,
    producer        = :producer,
    origin          = :origin,
    milk            = :milk,
    age_months      = :ageMonths,
    would_buy_again = :wouldBuyAgain,
    updated_at      = :updatedAt
WHERE id = :id
  AND owner_id = :ownerId
