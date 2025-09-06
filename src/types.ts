export interface Voucher {
  code: string;
}

export interface Campaign {
  id: string;
  validFrom: string;
  validTo: string;
  amount: number;
  currency: string;
  prefix: string;
  vouchers: Voucher[];
}
