
export class CreateFinancialEntityDto {
  businessId: string;
  name: string;
  type: string; // bank, cash, wallet
  currency?: string;
  balance?: number;
  description?: string;
  bankName?: string;
  accountNumber?: string;
  iban?: string;
}
