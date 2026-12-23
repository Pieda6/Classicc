-- Admin is now reached only through the owner's private login. Every existing account loses
-- admin rights, and the old default admin account (whose password was public) is removed.
UPDATE "User" SET "role" = 'CUSTOMER' WHERE "role" = 'ADMIN' AND "email" <> 'owner@classiccc.invalid';
DELETE FROM "User" u WHERE u."email" = 'admin@classicc.com' AND NOT EXISTS (SELECT 1 FROM "Order" o WHERE o."userId" = u."id");
UPDATE "User" SET "passwordHash" = 'disabled' WHERE "email" = 'admin@classicc.com';
