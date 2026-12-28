-- Records cli_export tokens that were exchanged for a CLI session so each can
-- be used only once (security scan 2026-12-23, CWE-613). Additive only.

-- CreateTable
CREATE TABLE "consumed_cli_tokens" (
    "jti" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consumed_cli_tokens_pkey" PRIMARY KEY ("jti")
);

-- CreateIndex
CREATE INDEX "consumed_cli_tokens_user_id_idx" ON "consumed_cli_tokens"("user_id");

-- CreateIndex
CREATE INDEX "consumed_cli_tokens_expires_at_idx" ON "consumed_cli_tokens"("expires_at");

-- AddForeignKey
ALTER TABLE "consumed_cli_tokens" ADD CONSTRAINT "consumed_cli_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
