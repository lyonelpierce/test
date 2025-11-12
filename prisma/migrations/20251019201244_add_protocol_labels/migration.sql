-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ProtocolLabel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "color" TEXT,
    "protocolId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProtocolLabel_protocolId_fkey" FOREIGN KEY ("protocolId") REFERENCES "Protocol" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ProtocolLabel" ("color", "id", "name", "protocolId") SELECT "color", "id", "name", "protocolId" FROM "ProtocolLabel";
DROP TABLE "ProtocolLabel";
ALTER TABLE "new_ProtocolLabel" RENAME TO "ProtocolLabel";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
