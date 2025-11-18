/*
  Warnings:

  - A unique constraint covering the columns `[vendorName]` on the table `Profile` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId]` on the table `Profile` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX `Profile_vendorName_userId_key` ON `Profile`;

-- CreateIndex
CREATE UNIQUE INDEX `Profile_vendorName_key` ON `Profile`(`vendorName`);

-- CreateIndex
CREATE UNIQUE INDEX `Profile_userId_key` ON `Profile`(`userId`);
