-- CreateTable
CREATE TABLE "ProtocolLabel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "color" TEXT,
    "protocolId" TEXT NOT NULL,
    CONSTRAINT "ProtocolLabel_protocolId_fkey" FOREIGN KEY ("protocolId") REFERENCES "Protocol" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
