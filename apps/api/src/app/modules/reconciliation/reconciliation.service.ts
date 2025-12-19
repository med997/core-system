import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { AccountsService } from '../accounting/accounts.service';

@Injectable()
export class ReconciliationService {
  constructor(
    private prisma: PrismaService,
    private accountsService: AccountsService
  ) {}

  async addToBasket(userId: string, transactionId: string, side: 'debit' | 'credit') {
    // Fetch transaction
    const transaction = await this.prisma.dailyTransaction.findUnique({
        where: { id: transactionId }
    });
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.reconciliationStatus !== 'pending') {
        throw new BadRequestException('Transaction already reconciled or matched');
    }

    const clearingAccountId = side === 'debit' ? transaction.debitClearingAccountId : transaction.creditClearingAccountId;

    // Add to basket
    return this.prisma.reconciliationBasket.upsert({
        where: { userId_transactionId: { userId, transactionId } },
        create: {
            userId,
            transactionId,
            side,
            amount: transaction.amount,
            clearingAccountId
        },
        update: {
            side,
            clearingAccountId
        }
    });
  }

  async getBasket(userId: string) {
    const items = await this.prisma.reconciliationBasket.findMany({
        where: { userId },
        include: { transaction: true, clearingAccount: true }
    });

    const totalDebit = items.filter(i => i.side === 'debit').reduce((sum, item) => sum + Number(item.amount), 0);
    const totalCredit = items.filter(i => i.side === 'credit').reduce((sum, item) => sum + Number(item.amount), 0);
    
    return {
        items,
        totalDebit,
        totalCredit,
        difference: totalDebit - totalCredit,
        isBalanced: Math.abs(totalDebit - totalCredit) < 0.01 && items.length > 0
    };
  }

  async clearBasket(userId: string) {
    return this.prisma.reconciliationBasket.deleteMany({ where: { userId } });
  }

  async getPendingTransactions() {
      return this.prisma.dailyTransaction.findMany({
          where: { reconciliationStatus: 'pending' },
          orderBy: { transactionDate: 'desc' }
      });
  }

  async executeMatch(userId: string, notes?: string) {
    const basket = await this.getBasket(userId);
    if (!basket.isBalanced) {
        throw new BadRequestException(`Basket is not balanced. Difference: ${basket.difference}`);
    }

    // Wrap in transaction
    return this.prisma.$transaction(async (tx) => {
        // Create Group
        const group = await tx.flexibleReconciliationGroup.create({
            data: {
                totalDebit: basket.totalDebit,
                totalCredit: basket.totalCredit,
                status: 'matched',
                createdBy: userId,
                notes
            }
        });

        // Update Transactions
        const transactionIds = basket.items.map(i => i.transactionId);
        await tx.dailyTransaction.updateMany({
            where: { id: { in: transactionIds } },
            data: {
                reconciliationStatus: 'matched',
                reconciliationId: group.id
            }
        });
        
        // Clear Basket
        await tx.reconciliationBasket.deleteMany({ where: { userId } });

        return group;
    });
  }

  // TODO: Post to Journal Entries (Phase 2 of reconciliation)
}
