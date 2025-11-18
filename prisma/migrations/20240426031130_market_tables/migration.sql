-- CreateTable
CREATE TABLE `Market` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `marketName` VARCHAR(191) NOT NULL,
    `marketDate` DATETIME(3) NOT NULL,
    `marketTime` VARCHAR(191) NOT NULL,
    `marketVenue` VARCHAR(191) NOT NULL,
    `marketCity` VARCHAR(191) NOT NULL,
    `marketState` VARCHAR(191) NOT NULL,
    `marketZip` VARCHAR(191) NOT NULL,
    `marketCountry` ENUM('USA') NOT NULL DEFAULT 'USA',
    `marketStatus` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `userId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MarketVendors` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `marketId` INTEGER NOT NULL,
    `vendorId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `MarketVendors_marketId_vendorId_key`(`marketId`, `vendorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Market` ADD CONSTRAINT `Market_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MarketVendors` ADD CONSTRAINT `MarketVendors_marketId_fkey` FOREIGN KEY (`marketId`) REFERENCES `Market`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MarketVendors` ADD CONSTRAINT `MarketVendors_vendorId_fkey` FOREIGN KEY (`vendorId`) REFERENCES `Profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
