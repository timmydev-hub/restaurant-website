-- CreateTable
CREATE TABLE "ContactResponse" (
    "id" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "adminName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContactResponse_contactId_idx" ON "ContactResponse"("contactId");

-- AddForeignKey
ALTER TABLE "ContactResponse" ADD CONSTRAINT "ContactResponse_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;
