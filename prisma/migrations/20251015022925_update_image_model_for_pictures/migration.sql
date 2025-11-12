/*
  Warnings:

  - Added the required column `bbox` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contentLayer` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dpi` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `height` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `label` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mimetype` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pageNumber` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `selfRef` to the `Image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `width` to the `Image` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Image" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "selfRef" TEXT NOT NULL,
    "contentLayer" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "pageNumber" INTEGER NOT NULL,
    "bbox" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "dpi" INTEGER NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "pageId" TEXT NOT NULL,
    CONSTRAINT "Image_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Image" ("id", "imageUrl", "pageId") SELECT "id", "imageUrl", "pageId" FROM "Image";
DROP TABLE "Image";
ALTER TABLE "new_Image" RENAME TO "Image";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
