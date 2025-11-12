/*
  Warnings:

  - Added the required column `pageCount` to the `Protocol` table without a default value. This is not possible if the table is not empty.
  - Added the required column `protocolsId` to the `Protocol` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `Protocol` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Protocol` table without a default value. This is not possible if the table is not empty.
  - Added the required column `versionNumber` to the `Protocol` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Protocol" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "protocolsId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "pageCount" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Protocol" ("createdAt", "id", "title") SELECT "createdAt", "id", "title" FROM "Protocol";
DROP TABLE "Protocol";
ALTER TABLE "new_Protocol" RENAME TO "Protocol";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
