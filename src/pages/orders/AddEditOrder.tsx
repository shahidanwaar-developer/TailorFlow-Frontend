import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { enqueueSnackbar } from "notistack";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { CustomerType } from "../../lib/type";
import type {
  OrderFormType,
  OrderStatus,
  OrderType,
  SuitType,
} from "../../lib/orderType";
import { get_all_customers_list } from "../../DAL/customer";
import {
  create_new_order,
  get_order_by_id,
  update_order_by_id,
} from "../../DAL/order";
import { CustomLoader } from "../../components/CustomLoader";

const orderStatuses: OrderStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
  "Delivered",
];

const createEmptySuit = (): SuitType => ({
  suitType: "",
  clothColor: "",
  clothDetails: "",
});

const emptyOrderForm: OrderFormType = {
  customerId: "",
  suits: [createEmptySuit()],
  totalAmount: 0,
  advancePaid: 0,
  deadline: "",
  orderStatus: "Pending",
};

const extractCustomers = (response: any): CustomerType[] => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.customers)) return response.customers;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const extractOrder = (response: any): OrderType | null => {
  if (response?.order?._id) return response.order;
  if (response?.data?._id) return response.data;
  if (response?._id) return response;
  return null;
};

const getCustomerId = (order?: Partial<OrderType>) => {
  if (!order?.customerId) return "";

  return typeof order.customerId === "string"
    ? order.customerId
    : order.customerId._id || "";
};

const toDateInputValue = (value?: string | Date) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const mapOrderToForm = (order: Partial<OrderType>): OrderFormType => ({
  customerId: getCustomerId(order),
  suits:
    Array.isArray(order.suits) && order.suits.length
      ? order.suits.map((suit) => ({
          _id: suit._id,
          suitType: suit.suitType || "",
          clothColor: suit.clothColor || "",
          clothDetails: suit.clothDetails || "",
        }))
      : [createEmptySuit()],
  totalAmount: Number(order.totalAmount) || 0,
  advancePaid: Number(order.advancePaid) || 0,
  deadline: toDateInputValue(order.deadline),
  orderStatus: order.orderStatus || "Pending",
});

export default function AddEditOrder() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState<OrderFormType>(emptyOrderForm);
  const [customers, setCustomers] = useState<CustomerType[]>([]);
  const [isPageLoading, setIsPageLoading] = useState(Boolean(id));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stateOrder = (
    state?.order && typeof state.order === "object" ? state.order : state
  ) as Partial<OrderType> | undefined;

  const remainingAmount = useMemo(
    () => Math.max(Number(form.totalAmount) - Number(form.advancePaid), 0),
    [form.totalAmount, form.advancePaid]
  );

  const paymentStatus = useMemo(() => {
    if (Number(form.totalAmount) <= 0 || Number(form.advancePaid) <= 0) {
      return "Unpaid";
    }

    if (Number(form.advancePaid) >= Number(form.totalAmount)) {
      return "Paid";
    }

    return "Partial";
  }, [form.totalAmount, form.advancePaid]);

  const updateField = <K extends keyof OrderFormType>(
    field: K,
    value: OrderFormType[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateSuit = (
    index: number,
    field: keyof Pick<SuitType, "suitType" | "clothColor" | "clothDetails">,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      suits: previous.suits.map((suit, suitIndex) =>
        suitIndex === index
          ? {
              ...suit,
              [field]: value,
            }
          : suit
      ),
    }));
  };

  const addSuit = () => {
    setForm((previous) => ({
      ...previous,
      suits: [...previous.suits, createEmptySuit()],
    }));
  };

  const removeSuit = (index: number) => {
    setForm((previous) => ({
      ...previous,
      suits:
        previous.suits.length === 1
          ? previous.suits
          : previous.suits.filter((_, suitIndex) => suitIndex !== index),
    }));
  };

  useEffect(() => {
    const loadPageData = async () => {
      try {
        setIsPageLoading(Boolean(id));

        const customerRequest = get_all_customers_list();

        if (id && stateOrder?._id) {
          setForm(mapOrderToForm(stateOrder));
          const customerResponse = await customerRequest;
          setCustomers(extractCustomers(customerResponse));
          return;
        }

        if (id) {
          const [customerResponse, orderResponse] = await Promise.all([
            customerRequest,
            get_order_by_id(id),
          ]);

          setCustomers(extractCustomers(customerResponse));

          const order = extractOrder(orderResponse);

          if (!order) {
            enqueueSnackbar(
              orderResponse?.message || "Order could not be loaded",
              { variant: "error" }
            );
            navigate("/orders");
            return;
          }

          setForm(mapOrderToForm(order));
          return;
        }

        const customerResponse = await customerRequest;
        setCustomers(extractCustomers(customerResponse));
      } catch (error) {
        console.error("Load order form error:", error);
        enqueueSnackbar("Unable to load order form data", {
          variant: "error",
        });
      } finally {
        setIsPageLoading(false);
      }
    };

    loadPageData();
  }, [id]);

  const validateForm = () => {
    if (!form.customerId) {
      enqueueSnackbar("Please select a customer", { variant: "warning" });
      return false;
    }

    if (!form.suits.length || form.suits.some((suit) => !suit.suitType.trim())) {
      enqueueSnackbar("Suit type is required for every suit", {
        variant: "warning",
      });
      return false;
    }

    if (Number(form.totalAmount) < 0 || Number(form.advancePaid) < 0) {
      enqueueSnackbar("Payment amounts cannot be negative", {
        variant: "warning",
      });
      return false;
    }

    if (Number(form.advancePaid) > Number(form.totalAmount)) {
      enqueueSnackbar("Advance paid cannot exceed total amount", {
        variant: "warning",
      });
      return false;
    }

    if (!form.deadline) {
      enqueueSnackbar("Please select an order deadline", {
        variant: "warning",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      customerId: form.customerId,
      suits: form.suits.map((suit) => ({
        suitType: suit.suitType.trim(),
        clothColor: suit.clothColor.trim(),
        clothDetails: suit.clothDetails.trim(),
      })),
      totalAmount: Number(form.totalAmount),
      advancePaid: Number(form.advancePaid),
      deadline: new Date(`${form.deadline}T00:00:00`).toISOString(),
      orderStatus: form.orderStatus,
    };

    try {
      setIsSubmitting(true);

      const response = id
        ? await update_order_by_id(payload, id)
        : await create_new_order(payload);

      const savedOrder = extractOrder(response);
      const successfulStatus =
        response?.status === 200 || response?.status === 201;

      if (savedOrder || successfulStatus) {
        enqueueSnackbar(
          response?.message ||
            (id
              ? "Order updated successfully"
              : "Order created successfully"),
          { variant: "success" }
        );

        navigate("/orders");
        return;
      }

      enqueueSnackbar(
        response?.message ||
          (id ? "Unable to update order" : "Unable to create order"),
        { variant: "error" }
      );
    } catch (error) {
      console.error("Save order error:", error);
      enqueueSnackbar("Something went wrong while saving the order", {
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPageLoading) {
    return (
      <div className="h-[420px]">
        <CustomLoader />
      </div>
    );
  }

  return (
    <div className="portal-container pb-6">
      <div className="mb-3 min-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="portal-icon-btn h-10 w-10"
          >
            <Icon icon="solar:arrow-left-linear" className="text-xl" />
          </button>

          <div className="min-w-0">
            <h1 className="portal-page-title truncate">
              {id ? "Edit Order" : "Add Order"}
            </h1>
            <p className="portal-page-description">
              {id
                ? "Update order, suit, payment, and delivery information."
                : "Create a tailoring order for an existing customer."}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <section className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Order Information</h2>
              <p className="portal-card-description">
                Select the customer and define the deadline and current status.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="portal-field md:col-span-2 xl:col-span-1">
              <label className="portal-label">Customer*</label>
              <select
                value={form.customerId}
                onChange={(event) =>
                  updateField("customerId", event.target.value)
                }
                className="portal-input"
                required
              >
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer._id} value={customer._id}>
                    {customer.name} — {customer.phone}
                  </option>
                ))}
              </select>

              {!customers.length && (
                <p className="portal-field-help">
                  No customer found. Create a customer before adding an order.
                </p>
              )}
            </div>

            <div className="portal-field">
              <label className="portal-label">Deadline*</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(event) =>
                  updateField("deadline", event.target.value)
                }
                className="portal-input"
                required
              />
            </div>

            <div className="portal-field">
              <label className="portal-label">Order Status</label>
              <select
                value={form.orderStatus}
                onChange={(event) =>
                  updateField(
                    "orderStatus",
                    event.target.value as OrderStatus
                  )
                }
                className="portal-input"
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Suits</h2>
              <p className="portal-card-description">
                Add one or more suits included in this order.
              </p>
            </div>

            <button
              type="button"
              onClick={addSuit}
              className="portal-btn portal-btn-secondary shrink-0"
            >
              <Icon icon="lucide:plus" className="h-4 w-4" />
              Add Suit
            </button>
          </div>

          <div className="space-y-3">
            {form.suits.map((suit, index) => (
              <div
                key={suit._id || index}
                className="rounded-[12px] border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/50"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-[14px] font-bold text-slate-950 dark:text-white">
                    Suit {index + 1}
                  </h3>

                  <button
                    type="button"
                    onClick={() => removeSuit(index)}
                    disabled={form.suits.length === 1}
                    className="portal-icon-btn text-red-600 dark:text-red-400"
                    aria-label={`Remove suit ${index + 1}`}
                  >
                    <Icon icon="lucide:trash-2" className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <div className="portal-field">
                    <label className="portal-label">Suit Type*</label>
                    <input
                      value={suit.suitType}
                      onChange={(event) =>
                        updateSuit(index, "suitType", event.target.value)
                      }
                      className="portal-input"
                      placeholder="e.g. Shalwar Kameez"
                      required
                    />
                  </div>

                  <div className="portal-field">
                    <label className="portal-label">Cloth Color</label>
                    <input
                      value={suit.clothColor}
                      onChange={(event) =>
                        updateSuit(index, "clothColor", event.target.value)
                      }
                      className="portal-input"
                      placeholder="e.g. Navy Blue"
                    />
                  </div>

                  <div className="portal-field md:col-span-2 xl:col-span-1">
                    <label className="portal-label">Cloth Details</label>
                    <input
                      value={suit.clothDetails}
                      onChange={(event) =>
                        updateSuit(index, "clothDetails", event.target.value)
                      }
                      className="portal-input"
                      placeholder="Fabric, design, or stitching notes"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Payment Information</h2>
              <p className="portal-card-description">
                The backend will calculate remaining amount and payment status.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="portal-field">
              <label className="portal-label">Total Amount*</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.totalAmount}
                onChange={(event) =>
                  updateField("totalAmount", Number(event.target.value) || 0)
                }
                className="portal-input"
                required
              />
            </div>

            <div className="portal-field">
              <label className="portal-label">Advance Paid</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.advancePaid}
                onChange={(event) =>
                  updateField("advancePaid", Number(event.target.value) || 0)
                }
                className="portal-input"
              />
            </div>

            <div className="rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
                Remaining
              </p>
              <p className="mt-2 text-[20px] font-bold text-slate-950 dark:text-white">
                Rs. {remainingAmount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
                Payment Status
              </p>
              <span
                className={[
                  "mt-2 inline-flex rounded-full px-3 py-1 text-[12px] font-bold",
                  paymentStatus === "Paid"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : paymentStatus === "Partial"
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                    : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                ].join(" ")}
              >
                {paymentStatus}
              </span>
            </div>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="portal-btn portal-btn-secondary w-full sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting || !customers.length}
            className="portal-btn portal-btn-primary w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <span className="portal-loader" />
                {id ? "Updating..." : "Saving..."}
              </>
            ) : (
              <>
                <Icon icon="lucide:save" className="h-5 w-5" />
                {id ? "Update Order" : "Save Order"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
