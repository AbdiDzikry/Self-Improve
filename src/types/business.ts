export interface DeductionItem {
  id: string;
  label: string;
  amount: number;
}

export interface BusinessIdea {
  id: string;
  name: string;
  capital: number;
  revenue: number;
  deductions: number;
  deductionItems?: DeductionItem[];
  notes: string;
  createdAt: number;
  updatedAt: number;
}
