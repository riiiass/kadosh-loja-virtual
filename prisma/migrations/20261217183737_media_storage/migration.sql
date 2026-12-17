-- AlterTable
ALTER TABLE "Media" ADD COLUMN     "storageKey" TEXT,
ALTER COLUMN "data" DROP NOT NULL;
