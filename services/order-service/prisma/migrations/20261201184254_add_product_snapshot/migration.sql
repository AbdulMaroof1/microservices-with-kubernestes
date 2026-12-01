/*
  Warnings:

  - Added the required column `productName` to the `orders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sku` to the `orders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `variantName` to the `orders` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "productName" TEXT NOT NULL,
ADD COLUMN     "sku" TEXT NOT NULL,
ADD COLUMN     "variantName" TEXT NOT NULL;
