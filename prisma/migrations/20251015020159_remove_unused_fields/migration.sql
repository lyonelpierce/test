/*
  Warnings:

  - You are about to drop the column `status` on the `Protocol` table. All the data in the column will be lost.
  - You are about to drop the column `versionNumber` on the `Protocol` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Protocol" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "protocolsId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "pageCount" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Protocol" ("createdAt", "id", "pageCount", "protocolsId", "title", "updatedAt") SELECT "createdAt", "id", "pageCount", "protocolsId", "title", "updatedAt" FROM "Protocol";
DROP TABLE "Protocol";
ALTER TABLE "new_Protocol" RENAME TO "Protocol";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
