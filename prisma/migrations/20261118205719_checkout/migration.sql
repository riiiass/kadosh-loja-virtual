-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "paidAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "checkoutUrl" TEXT,
ADD COLUMN     "preferenceId" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "heightCm" INTEGER NOT NULL DEFAULT 4,
ADD COLUMN     "lengthCm" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "weightGrams" INTEGER NOT NULL DEFAULT 250,
ADD COLUMN     "widthCm" INTEGER NOT NULL DEFAULT 25;
