import { useState } from "react";
import { Icon } from "@iconify/react";

type Measurement = {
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

type CustomerForm = {
  adminId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  isNotify: boolean;
  measurements: Measurement;
  lastUpdated: Date;
  isDeleted: boolean;
};

interface AddEditCustomerProps {
  mode?: "add" | "edit";
  initialCustomer?: Partial<CustomerForm>;
  onSectionChange?: (section: string) => void;
}

const defaultMeasurements: Measurement = {
  lmbai: 0,
  bazoo: 0,
  teera: 0,
  gla: 0,
  chati: 0,
  kmr: 0,
  geera: 0,
  shalwar: 0,
  pancha: 0,
  knda: 0,
  kaf: 0,
  slai: "Single",
  reshmi: false,
  front: 0,
  side: 0,
  zip: 0,
  colr: false,
  ban: false,
  pleat: false,
  message: "",
  detail: "",
};

const numberFields: { name: keyof Measurement; label: string }[] = [
  { name: "lmbai", label: "Lmbai" },
  { name: "bazoo", label: "Bazoo" },
  { name: "teera", label: "Teera" },
  { name: "gla", label: "Gla" },
  { name: "chati", label: "Chati" },
  { name: "kmr", label: "Kmr" },
  { name: "geera", label: "Geera" },
  { name: "shalwar", label: "Shalwar" },
  { name: "pancha", label: "Pancha" },
  { name: "knda", label: "Knda" },
  { name: "kaf", label: "Kaf" },
  { name: "front", label: "Front" },
  { name: "side", label: "Side" },
  { name: "zip", label: "Zip" },
];

const booleanFields: { name: keyof Measurement; label: string }[] = [
  { name: "reshmi", label: "Reshmi" },
  { name: "colr", label: "Colr" },
  { name: "ban", label: "Ban" },
  { name: "pleat", label: "Pleat" },
];

export default function AddEditCustomer({
  mode = "add",
  initialCustomer,
  onSectionChange,
}: AddEditCustomerProps) {
  const [form, setForm] = useState<CustomerForm>({
    adminId: initialCustomer?.adminId || localStorage.getItem("adminId") || "",
    name: initialCustomer?.name || "",
    phone: initialCustomer?.phone || "",
    email: initialCustomer?.email || "",
    address: initialCustomer?.address || "",
    isNotify: initialCustomer?.isNotify ?? true,
    measurements: {
      ...defaultMeasurements,
      ...initialCustomer?.measurements,
    },
    lastUpdated: initialCustomer?.lastUpdated || new Date(),
    isDeleted: initialCustomer?.isDeleted ?? false,
  });

  const updateField = (
    field: keyof Omit<CustomerForm, "measurements" | "lastUpdated">,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateMeasurement = (
    field: keyof Measurement,
    value: string | number | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      measurements: {
        ...prev.measurements,
        [field]: value,
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const customerObject: CustomerForm = {
      adminId: form.adminId,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(),
      address: form.address.trim(),
      isNotify: form.isNotify,
      measurements: {
        ...form.measurements,
        message: form.measurements.message.trim(),
        detail: form.measurements.detail.trim(),
      },
      lastUpdated: new Date(),
      isDeleted: form.isDeleted,
    };

    console.log("Customer Object:", customerObject);
  };

  return (
    <div className="portal-container">
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="portal-page-title">
            {mode === "edit" ? "Edit Customer" : "Add Customer"}
          </h1>
          <p className="portal-page-description">
            {mode === "edit"
              ? "Update customer details and measurements."
              : "Create a new customer with complete measurement details."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Customer Info */}
        <div className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Customer Information</h2>
              <p className="portal-card-description">
                Basic customer contact information.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="portal-field">
              <label className="portal-label">Admin ID</label>
              <input
                value={form.adminId}
                onChange={(e) => updateField("adminId", e.target.value)}
                className="portal-input"
                placeholder="Admin ObjectId"
                required
              />
            </div>

            <div className="portal-field">
              <label className="portal-label">Customer Name</label>
              <input
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="portal-input"
                placeholder="Enter customer name"
                required
              />
            </div>

            <div className="portal-field">
              <label className="portal-label">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="portal-input"
                placeholder="Enter phone number"
                required
              />
            </div>

            <div className="portal-field">
              <label className="portal-label">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                className="portal-input"
                placeholder="Enter email address"
              />
            </div>

            <div className="portal-field md:col-span-2">
              <label className="portal-label">Address</label>
              <input
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                className="portal-input"
                placeholder="Enter customer address"
              />
            </div>

            <label className="flex items-center gap-3 rounded-[10px]  dark:border-slate-800 dark:bg-slate-950">
              <input
                type="checkbox"
                checked={form.isNotify}
                onChange={(e) => updateField("isNotify", e.target.checked)}
                className="portal-checkbox"
              />
              <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                Enable Notifications
              </span>
            </label>
          </div>
        </div>

        {/* Measurements */}
        <div className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Measurements</h2>
              <p className="portal-card-description">
                Add all tailoring measurements for this customer.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {numberFields.map((field) => (
              <div key={field.name} className="portal-field">
                <label className="portal-label">{field.label}</label>
                <input
                  type="number"
                  value={form.measurements[field.name] as number}
                  onChange={(e) =>
                    updateMeasurement(field.name, Number(e.target.value) || 0)
                  }
                  className="portal-input"
                  placeholder="0"
                />
              </div>
            ))}

            <div className="portal-field">
              <label className="portal-label">Slai</label>
              <select
                value={form.measurements.slai}
                onChange={(e) =>
                  updateMeasurement(
                    "slai",
                    e.target.value as Measurement["slai"]
                  )
                }
                className="portal-input"
              >
                <option value="Single">Single</option>
                <option value="Double">Double</option>
              </select>
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Stitching Options</h2>
              <p className="portal-card-description">
                Select extra options for this customer.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {booleanFields.map((field) => (
              <label
                key={field.name}
                className="flex items-center gap-3 rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <input
                  type="checkbox"
                  checked={form.measurements[field.name] as boolean}
                  onChange={(e) =>
                    updateMeasurement(field.name, e.target.checked)
                  }
                  className="portal-checkbox"
                />
                <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                  {field.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Notes</h2>
              <p className="portal-card-description">
                Add message or extra detail for this customer.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="portal-field">
              <label className="portal-label">Message</label>
              <textarea
                value={form.measurements.message}
                onChange={(e) => updateMeasurement("message", e.target.value)}
                className="portal-input min-h-[110px] py-3"
                placeholder="Enter message"
              />
            </div>

            <div className="portal-field">
              <label className="portal-label">Detail</label>
              <textarea
                value={form.measurements.detail}
                onChange={(e) => updateMeasurement("detail", e.target.value)}
                className="portal-input min-h-[110px] py-3"
                placeholder="Enter extra detail"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => onSectionChange?.("customers")}
            className="portal-btn portal-btn-secondary w-full sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="portal-btn portal-btn-primary w-full sm:w-auto"
          >
            <Icon icon="lucide:save" className="h-5 w-5" />
            {mode === "edit" ? "Update Customer" : "Save Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}