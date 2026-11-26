-- CreateEnum
CREATE TYPE "AllergenType" AS ENUM ('DAIRY', 'GLUTEN', 'PEANUT', 'TREE_NUT', 'EGG', 'SOY', 'SESAME', 'SHELLFISH', 'FISH');

-- CreateTable
CREATE TABLE "InventoryItemAllergen" (
    "id" SERIAL NOT NULL,
    "allergen" "AllergenType" NOT NULL,
    "inventoryItemId" INTEGER NOT NULL,

    CONSTRAINT "InventoryItemAllergen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InventoryItemAllergen_allergen_idx" ON "InventoryItemAllergen"("allergen");

-- CreateIndex
CREATE UNIQUE INDEX "InventoryItemAllergen_inventoryItemId_allergen_key" ON "InventoryItemAllergen"("inventoryItemId", "allergen");

-- AddForeignKey
ALTER TABLE "InventoryItemAllergen" ADD CONSTRAINT "InventoryItemAllergen_inventoryItemId_fkey" FOREIGN KEY ("inventoryItemId") REFERENCES "InventoryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
