export interface IEMIBank {
  bank_name: string;
  is_online: boolean;
  min_transaction?: number;
  emi_charges: { [months: number]: number }; // {3: 4.52, 6: 6.76, ...}
}

export interface IEMI {
  bank: IEMIBank;
  bank_status?: "active" | "in-active";
}