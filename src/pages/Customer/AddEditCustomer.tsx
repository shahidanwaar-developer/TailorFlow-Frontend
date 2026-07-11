import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import type { CustomerType, MeasurementType } from "../../lib/type";
import { create_new_customer, update_customer_by_id } from "../../DAL/customer";
import { enqueueSnackbar } from "notistack";
import { useLocation, useNavigate, useParams } from "react-router-dom";

interface AddEditCustomerProps {
  mode?: "add" | "edit";
  initialCustomer?: Partial<CustomerType>;
  onSectionChange?: (section: string) => void;
}

const defaultMeasurements: MeasurementType = {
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

const numberFields: { name: keyof MeasurementType; label: string }[] = [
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

const booleanFields: { name: keyof MeasurementType; label: string }[] = [
  { name: "reshmi", label: "Reshmi" },
  { name: "colr", label: "Colr" },
  { name: "ban", label: "Ban" },
  { name: "pleat", label: "Pleat" },
];

const emptyCustomerObject = {
  name: "",
  phone: "",
  email: "",
  address: "",
  isNotify: true,
  measurements: {
    ...defaultMeasurements,
  },
  lastUpdated: new Date(),
  isDeleted: false,
}

export default function AddEditCustomer({ }: AddEditCustomerProps) {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  console.log(state, "sssssssssssss");

  const localAdmin = localStorage.getItem("tailor");
  const admin = JSON.parse(localAdmin || "");
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState(emptyCustomerObject);

  const updateField = (
    field: keyof Omit<CustomerType, "measurements" | "lastUpdated">,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateMeasurement = (
    field: keyof MeasurementType,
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const customerObject = {
      adminId: admin.id,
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
    const response = id ?
      await update_customer_by_id(customerObject, id) :
      await create_new_customer(customerObject);
    console.log(response, "API response.......");
    if (response.status === 201 || response.status === 200) {
      // setCustomers(response?.customers);
      setIsLoading(false);
      navigate("/customers");
      enqueueSnackbar(response.message ||
        (id ? "Customer Updated Successfully" :
          "Customer Added Successfully"), { variant: "success" });
    } else {
      setIsLoading(false);
      enqueueSnackbar(response.message ||
        (id ? "Cannot Updated" :
          "Cannot Saved"), { variant: "error" });
    }
  };

  useEffect(() => {
    if (state?._id) {
      setForm({
        ...state
      })
    }
  }, [state])

  return (
    <div className="portal-container">
      <div className="min-w-0 mb-2">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-primary-800 dark:hover:bg-primary-950/35 dark:hover:text-primary-300"
          >
            <Icon icon="solar:arrow-left-linear" className="text-xl" />
          </button>

          <div className="min-w-0">
            <h1 className="portal-page-title truncate">
              {id ? "Edit Customer" : "Add Customer"}
            </h1>
            <p className="portal-page-description">
              {id
                ? "Update customer details and measurements."
                : "Create a new customer with complete measurement details."}
            </p>
          </div>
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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="portal-field">
              <label className="portal-label">Customer Name*</label>
              <input
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="portal-input"
                placeholder="Enter customer name"
                required
              />
            </div>

            <div className="portal-field">
              <label className="portal-label">Phone*</label>
              <input
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="portal-input"
                type="tel"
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

            <div className="portal-field">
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
                    e.target.value as MeasurementType["slai"]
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
            onClick={() => navigate("/customers")}
            className="portal-btn portal-btn-secondary w-full sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="portal-btn portal-btn-primary w-full sm:w-auto"
          >
            {isLoading ? (
              <>
                <span className="portal-loader" />
                {id ? "Updating..." : "Saving..."}
              </>
            ) : (
              <>
                <Icon icon="lucide:save" className="h-5 w-5" />
                {id ? "Update Customer" : "Save Customer"}
              </>
            )}

          </button>
        </div>
      </form>
    </div>
  );
}