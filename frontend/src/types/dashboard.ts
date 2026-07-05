export interface WalletResponse {
  balance: number;
  user: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  createdAt: string;
}