export type MeasurementType = {
  lmbai: number;
  bazoo: number;
  teera: number;
  gla: number;
  chati: number;
  kmr: number;
  geera: number;
  shalwar: number;
  pancha: number;
  knda: number;
  kaf: number;
  slai: "Single" | "Double";
  reshmi: boolean;
  front: number;
  side: number;
  zip: number;
  colr: boolean;
  ban: boolean;
  pleat: boolean;
  message: string;
  detail: string;
};

export type CustomerType = {
  _id: string;
  adminId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  isNotify: boolean;
  measurements: MeasurementType;
  lastUpdated: Date;
  isDeleted: boolean;
};

export type TailorMasterType = {
  id: string;
  username: String;
  email: String;
  shopName: string;
  phone: string
};

export type TailorContextType = undefined | {
    tailorDetail: TailorMasterType,
    setTailorDetail: (tailorDetail: TailorMasterType) => void
}