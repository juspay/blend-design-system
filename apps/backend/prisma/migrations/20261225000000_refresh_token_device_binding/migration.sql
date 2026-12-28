-- Binds the refresh tokens of CLI sessions to the device that logged in
-- (security rescan 2026-12-23, CWE-613). Additive only: browser sessions and
-- CLI sessions created before this migration keep a NULL device_hash.

-- AlterTable
ALTER TABLE "refresh_tokens" ADD COLUMN "device_hash" VARCHAR(64);
