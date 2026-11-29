SELECT id, username, password_hash, created_at
FROM app_user
WHERE lower(username) = lower(:username)
