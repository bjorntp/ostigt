UPDATE tasting
SET tasted_on    = :tastedOn,
    rating       = :rating,
    notes        = :notes,
    price        = :price,
    where_bought = :whereBought
WHERE id = :id
