/*
  Warnings:

  - A unique constraint covering the columns `[vendorName,userId]` on the table `Profile` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE `MarketVendors` DROP FOREIGN KEY `MarketVendors_vendorId_fkey`;

-- CreateIndex
CREATE UNIQUE INDEX `Profile_vendorName_userId_key` ON `Profile`(`vendorName`, `userId`);

-- AddForeignKey
ALTER TABLE `MarketVendors` ADD CONSTRAINT `MarketVendors_vendorId_fkey` FOREIGN KEY (`vendorId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
