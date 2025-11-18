/*
  Warnings:

  - You are about to drop the column `aprroved` on the `Profile` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `Profile` DROP COLUMN `aprroved`,
    ADD COLUMN `approved` BOOLEAN NOT NULL DEFAULT false;
