-- CreateEnum
CREATE TYPE "BannerPlacement" AS ENUM ('HERO', 'COLLECTION');

-- AlterTable
ALTER TABLE "Banner" ADD COLUMN     "buttonLabel" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "mediaId" TEXT,
ADD COLUMN     "placement" "BannerPlacement" NOT NULL DEFAULT 'HERO';
