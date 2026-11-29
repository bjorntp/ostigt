SELECT ct.cheese_id, ct.type
FROM cheese_type ct
         JOIN cheese c ON c.id = ct.cheese_id
WHERE c.owner_id = :ownerId
