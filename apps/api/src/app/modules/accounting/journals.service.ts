import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class JournalsService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.CoreJournalEntryCreateInput) {
    // Validate Total Debit == Total Credit
    if (data.lines && (data.lines as any).create) {
        const lines = (data.lines as any).create;
        let debit = 0;
        let credit = 0;
        for (const line of lines) {
            debit += Number(line.debit || 0);
            credit += Number(line.credit || 0);
        }
        if (Math.abs(debit - credit) > 0.01) {
            throw new BadRequestException(`Journal Entry is not balanced. Debit: ${debit}, Credit: ${credit}`);
        }
        
        // Update Totals in Header
        data.totalDebit = debit;
        data.totalCredit = credit;
    }

    return this.prisma.coreJournalEntry.create({
      data,
      include: { lines: { include: { account: true } } },
    });
  }

  async findAll() {
    return this.prisma.coreJournalEntry.findMany({
      include: { lines: true },
      orderBy: { entryDate: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.coreJournalEntry.findUnique({
      where: { id },
      include: { lines: { include: { account: true } } },
    });
  }

  async post(id: string) {
    return this.prisma.$transaction(async (tx) => {
        const entry = await tx.coreJournalEntry.findUnique({ 
            where: { id }, 
            include: { lines: true } 
        });
        if (!entry) throw new BadRequestException('Entry not found');
        if (entry.status === 'posted') throw new BadRequestException('Already posted');

        // Logic to update account balance removed as 'currentBalance' field is missing in schema.
        // If balance tracking is required, add 'currentBalance' to CoreAccount schema.

        return tx.coreJournalEntry.update({
            where: { id },
            data: { status: 'posted', postedAt: new Date() }
        });
    });
  }
}
