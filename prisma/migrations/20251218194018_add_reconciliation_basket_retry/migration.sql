-- AlterTable
ALTER TABLE "daily_transactions" ADD COLUMN     "match_id" UUID;

-- CreateTable
CREATE TABLE "reconciliation_basket" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "session_id" UUID,
    "transaction_id" UUID NOT NULL,
    "side" VARCHAR(10) NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "clearing_account_id" UUID NOT NULL,
    "added_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reconciliation_basket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_StationManager" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL
);

-- CreateIndex
CREATE INDEX "reconciliation_basket_user_id_idx" ON "reconciliation_basket"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "reconciliation_basket_user_id_transaction_id_key" ON "reconciliation_basket"("user_id", "transaction_id");

-- CreateIndex
CREATE UNIQUE INDEX "_StationManager_AB_unique" ON "_StationManager"("A", "B");

-- CreateIndex
CREATE INDEX "_StationManager_B_index" ON "_StationManager"("B");

-- AddForeignKey
ALTER TABLE "reconciliation_basket" ADD CONSTRAINT "reconciliation_basket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "core_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reconciliation_basket" ADD CONSTRAINT "reconciliation_basket_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "daily_transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reconciliation_basket" ADD CONSTRAINT "reconciliation_basket_clearing_account_id_fkey" FOREIGN KEY ("clearing_account_id") REFERENCES "core_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_StationManager" ADD CONSTRAINT "_StationManager_A_fkey" FOREIGN KEY ("A") REFERENCES "core_organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_StationManager" ADD CONSTRAINT "_StationManager_B_fkey" FOREIGN KEY ("B") REFERENCES "core_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
