CREATE TABLE "learning_certificates" (
    "code" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "activeUserId" TEXT,
    "name" TEXT NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "learning_certificates_pkey" PRIMARY KEY ("code")
);

CREATE UNIQUE INDEX "learning_certificates_activeUserId_key" ON "learning_certificates"("activeUserId");

CREATE INDEX "learning_certificates_userId_idx" ON "learning_certificates"("userId");

ALTER TABLE "learning_certificates" ADD CONSTRAINT "learning_certificates_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
