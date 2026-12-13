UPDATE "users"
SET "permissions" = array_append("permissions", 'LEARNING_VIEW')
WHERE "staffRole" = 'ADMIN' AND NOT ('LEARNING_VIEW' = ANY("permissions"));
