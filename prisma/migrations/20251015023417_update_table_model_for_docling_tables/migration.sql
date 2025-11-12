/*
  Warnings:

  - Added the required column `bbox` to the `Table` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contentLayer` to the `Table` table without a default value. This is not possible if the table is not empty.
  - Added the required column `label` to the `Table` table without a default value. This is not possible if the table is not empty.
  - Added the required column `numCols` to the `Table` table without a default value. This is not possible if the table is not empty.
  - Added the required column `numRows` to the `Table` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pageNumber` to the `Table` table without a default value. This is not possible if the table is not empty.
  - Added the required column `selfRef` to the `Table` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Table" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "selfRef" TEXT NOT NULL,
    "contentLayer" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "pageNumber" INTEGER NOT NULL,
    "bbox" TEXT NOT NULL,
    "numRows" INTEGER NOT NULL,
    "numCols" INTEGER NOT NULL,
    "html" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    CONSTRAINT "Table_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Table" ("html", "id", "pageId") SELECT "html", "id", "pageId" FROM "Table";
DROP TABLE "Table";
ALTER TABLE "new_Table" RENAME TO "Table";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
