import type { CustomerType } from "./type";

export type OrderStatus =
  | "Pending"
  | "In Progress"
  | "Completed"
  | "Delivered";

export type PaymentStatus = "Unpaid" | "Partial" | "Paid";

export interface SuitType {
  _id?: string;
  suitType: string;
  clothColor: string;
  clothDetails: string;
}

export type OrderCustomerType = Pick<
  CustomerType,
  | "_id"
  | "name"
  | "phone"
  | "email"
  | "address"
  | "isNotify"
  | "measurements"
  | "lastUpdated"
  | "isDeleted"
>;

export interface OrderType {
  _id?: string;
  adminId?: string;
  customerId: string | OrderCustomerType;
  suits: SuitType[];
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  advancePaid: number;
  remainingAmount: number;
  deadline: string | Date;
  deliveredAt?: string | Date | null;
  isDeleted?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface OrderFormType {
  customerId: string;
  suits: SuitType[];
  totalAmount: number;
  advancePaid: number;
  deadline: string;
  orderStatus: OrderStatus;
}
