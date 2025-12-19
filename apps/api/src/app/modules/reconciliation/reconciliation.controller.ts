import { Controller, Get, Post, Body, Delete, UseGuards, Request } from '@nestjs/common';
import { ReconciliationService } from './reconciliation.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('reconciliation')
@UseGuards(AuthGuard('jwt'))
export class ReconciliationController {
  constructor(private readonly reconciliationService: ReconciliationService) {}

  @Get('basket')
  getBasket(@Request() req: any) {
    return this.reconciliationService.getBasket(req.user.id);
  }

  @Post('basket')
  addToBasket(@Request() req: any, @Body() body: { transactionId: string; side: 'debit' | 'credit' }) {
    return this.reconciliationService.addToBasket(req.user.id, body.transactionId, body.side);
  }

  @Delete('basket')
  clearBasket(@Request() req: any) {
    return this.reconciliationService.clearBasket(req.user.id);
  }

  @Post('execute')
  executeMatch(@Request() req: any, @Body() body: { notes?: string }) {
    return this.reconciliationService.executeMatch(req.user.id, body.notes);
  }

  @Get('transactions/pending')
  getPendingTransactions() {
      return this.reconciliationService.getPendingTransactions();
  }
}
