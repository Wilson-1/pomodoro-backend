-- CreateTable
CREATE TABLE "public"."PomodoroLog" (
    "id" SERIAL NOT NULL,
    "completed" INTEGER NOT NULL,
    "paused" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PomodoroLog_pkey" PRIMARY KEY ("id")
);
