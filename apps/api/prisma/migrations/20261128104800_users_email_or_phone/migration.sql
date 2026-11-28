-- A user must have at least one unique identifier (email and/or phone).
ALTER TABLE "users" ADD CONSTRAINT "users_email_or_phone_chk"
CHECK ("email" IS NOT NULL OR "phone" IS NOT NULL);
