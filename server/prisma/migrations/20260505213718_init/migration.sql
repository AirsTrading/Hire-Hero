-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "businessName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "businessType" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'INTRODUCER',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Referral" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "referralId" TEXT NOT NULL,
    "introducerId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "eligibilityScore" INTEGER NOT NULL,
    "eligibilityVerdict" TEXT NOT NULL,
    "feeAmount" REAL,
    "adminNotes" TEXT,
    "accidentDate" TEXT NOT NULL,
    "clientAtFault" BOOLEAN NOT NULL,
    "thirdPartyReg" TEXT,
    "thirdPartyInsurer" TEXT,
    "policeReport" BOOLEAN NOT NULL,
    "policeRef" TEXT,
    "accidentDescription" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientDob" TEXT NOT NULL,
    "clientAddress" TEXT NOT NULL,
    "clientPhone" TEXT NOT NULL,
    "clientEmail" TEXT NOT NULL,
    "hasVehicle" BOOLEAN NOT NULL,
    "vehicleDriveable" BOOLEAN NOT NULL,
    "hasComprehensive" BOOLEAN NOT NULL,
    "hasCourtesyCar" BOOLEAN NOT NULL,
    "vehicleReg" TEXT NOT NULL,
    "vehicleMake" TEXT NOT NULL,
    "vehicleModel" TEXT NOT NULL,
    "vehicleYear" INTEGER NOT NULL,
    "damageDescription" TEXT NOT NULL,
    "vehicleRecovered" BOOLEAN NOT NULL,
    "pdfPath" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Referral_introducerId_fkey" FOREIGN KEY ("introducerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Referral_referralId_key" ON "Referral"("referralId");
