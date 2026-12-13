ALTER TYPE "AdminPermission" ADD VALUE 'LEARNING_VIEW';

CREATE TABLE "learning_stop_progress" (
    "userId" TEXT NOT NULL,
    "unit" INTEGER NOT NULL,
    "stop" INTEGER NOT NULL,
    "stars" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_stop_progress_pkey" PRIMARY KEY ("userId","unit","stop")
);

CREATE TABLE "learning_checkpoints" (
    "userId" TEXT NOT NULL,
    "unit" INTEGER NOT NULL,
    "stop" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_checkpoints_pkey" PRIMARY KEY ("userId","unit")
);

CREATE TABLE "learning_answers" (
    "userId" TEXT NOT NULL,
    "stepId" TEXT NOT NULL,
    "unit" INTEGER NOT NULL,
    "stop" INTEGER NOT NULL,
    "right" INTEGER NOT NULL DEFAULT 0,
    "wrong" INTEGER NOT NULL DEFAULT 0,
    "open" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_answers_pkey" PRIMARY KEY ("userId","stepId")
);

CREATE TABLE "learning_texts" (
    "userId" TEXT NOT NULL,
    "stepId" TEXT NOT NULL,
    "unit" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_texts_pkey" PRIMARY KEY ("userId","stepId")
);

CREATE TABLE "learning_days" (
    "userId" TEXT NOT NULL,
    "day" DATE NOT NULL,

    CONSTRAINT "learning_days_pkey" PRIMARY KEY ("userId","day")
);

CREATE INDEX "learning_stop_progress_updatedAt_idx" ON "learning_stop_progress"("updatedAt");

CREATE INDEX "learning_answers_userId_unit_idx" ON "learning_answers"("userId", "unit");

CREATE INDEX "learning_texts_userId_unit_idx" ON "learning_texts"("userId", "unit");

ALTER TABLE "learning_stop_progress" ADD CONSTRAINT "learning_stop_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "learning_checkpoints" ADD CONSTRAINT "learning_checkpoints_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "learning_answers" ADD CONSTRAINT "learning_answers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "learning_texts" ADD CONSTRAINT "learning_texts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "learning_days" ADD CONSTRAINT "learning_days_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
