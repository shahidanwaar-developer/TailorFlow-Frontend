import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { enqueueSnackbar } from "notistack";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import type { CustomerType } from "../../lib/type";
import type {
  OrderFormType,
  OrderStatus,
  SuitType,
} from "../../lib/orderType";

import { get_all_customers_list } from "../../DAL/customer";
import {
  create_new_order,
  update_order_by_id,
} from "../../DAL/order";

const suitTypes = [
  "Shalwar Kameez",
  "Trouser Kameez",
  "Kurta Pajama",
  "Sherwani",
];

const emptySuitObject: SuitType = {
  suitType: "",
  clothColor: "",
  clothDetails: "",
};

const emptyOrderObject: OrderFormType = {
  customerId: "",
  suits: [
    {
      ...emptySuitObject,
    },
  ],
  totalAmount: 0,
  advancePaid: 0,
  deadline: "",
  orderStatus: "Pending",
};

export default function AddEditOrder() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [customers, setCustomers] = useState<CustomerType[]>([]);
  const [form, setForm] = useState<OrderFormType>(emptyOrderObject);

  const updateField = <K extends keyof OrderFormType>(
    field: K,
    value: OrderFormType[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateSuit = (
    index: number,
    field: keyof SuitType,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      suits: prev.suits.map((suit, suitIndex) =>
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
    setForm((prev) => ({
      ...prev,
      suits: [
        ...prev.suits,
        {
          ...emptySuitObject,
        },
      ],
    }));
  };

  const removeSuit = (index: number) => {
    if (form.suits.length === 1) {
      enqueueSnackbar("At least one suit is required", {
        variant: "warning",
      });

      return;
    }

    setForm((prev) => ({
      ...prev,
      suits: prev.suits.filter(
        (_, suitIndex) => suitIndex !== index
      ),
    }));
  };

  async function getCustomersListing() {
    const response = await get_all_customers_list();
    console.log(response, "API response.......");
    if (response.status === 200 || response.status === 201) {
      setCustomers(response?.customers);
    } else {
      enqueueSnackbar("Cannot get the List of Customers", { variant: "error" });
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.customerId) {
      enqueueSnackbar("Please select a customer", {
        variant: "warning",
      });

      return;
    }

    const hasEmptySuitType = form.suits.some(
      (suit) => !suit.suitType.trim()
    );

    if (hasEmptySuitType) {
      enqueueSnackbar("Suit type is required for every suit", {
        variant: "warning",
      });

      return;
    }

    if (Number(form.totalAmount) < 0) {
      enqueueSnackbar("Total amount cannot be negative", {
        variant: "warning",
      });

      return;
    }

    if (Number(form.advancePaid) < 0) {
      enqueueSnackbar("Advance paid cannot be negative", {
        variant: "warning",
      });

      return;
    }

    if (
      Number(form.advancePaid) >
      Number(form.totalAmount)
    ) {
      enqueueSnackbar(
        "Advance paid cannot be greater than total amount",
        {
          variant: "warning",
        }
      );

      return;
    }

    if (!form.deadline) {
      enqueueSnackbar("Please select a deadline", {
        variant: "warning",
      });

      return;
    }

    setIsLoading(true);

    const orderObject = {
      customerId: form.customerId,

      suits: form.suits.map((suit) => ({
        suitType: suit.suitType.trim(),
        clothColor: suit.clothColor.trim(),
        clothDetails: suit.clothDetails.trim(),
      })),

      totalAmount: Number(form.totalAmount),
      advancePaid: Number(form.advancePaid),

      deadline: new Date(
        `${form.deadline}T00:00:00`
      ).toISOString(),

      orderStatus: form.orderStatus,
    };

    console.log("Order Object:", orderObject);

    const response = id
      ? await update_order_by_id(orderObject, id)
      : await create_new_order(orderObject);

    console.log(response, "Order API response.......");

    if (
      response?.status === 201 ||
      response?.status === 200
    ) {
      setIsLoading(false);

      navigate("/orders");

      enqueueSnackbar(
        response?.message ||
        (id
          ? "Order Updated Successfully"
          : "Order Added Successfully"),
        {
          variant: "success",
        }
      );
    } else {
      setIsLoading(false);

      enqueueSnackbar(
        response?.message ||
        (id
          ? "Cannot Update Order"
          : "Cannot Save Order"),
        {
          variant: "error",
        }
      );
    }
  };

  useEffect(() => {
    getCustomersListing();
  }, []);

  useEffect(() => {
    const orderState = state?.order || state;
    console.log(orderState, "ttttttt");
    

    if (orderState?._id) {
      const customerId =  orderState.customerId?._id;

      const formattedDeadline = orderState.deadline
        ? new Date(orderState.deadline)
          .toISOString()
          .split("T")[0]
        : "";

      setForm({
        customerId: customerId || "",

        suits:
          orderState.suits?.length > 0
            ? orderState.suits.map((suit: SuitType) => ({
              ...suit,
              suitType: suit.suitType || "",
              clothColor: suit.clothColor || "",
              clothDetails: suit.clothDetails || "",
            }))
            : [
              {
                ...emptySuitObject,
              },
            ],

        totalAmount: Number(orderState.totalAmount) || 0,
        advancePaid: Number(orderState.advancePaid) || 0,
        deadline: formattedDeadline,
        orderStatus: orderState.orderStatus || "Pending",
      });
    }
  }, [state]);

  const remainingAmount = Math.max(
    Number(form.totalAmount) -
    Number(form.advancePaid),
    0
  );

  const selectedCustomer = customers.find(
    (customer) => customer._id === form.customerId
  );

  const paymentStatus =
    Number(form.totalAmount) <= 0 ||
      Number(form.advancePaid) <= 0
      ? "Unpaid"
      : Number(form.advancePaid) >=
        Number(form.totalAmount)
        ? "Paid"
        : "Partial";

  return (
    <div className="portal-container pb-6">
      <div className="mb-2 min-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-primary-800 dark:hover:bg-primary-950/35 dark:hover:text-primary-300"
          >
            <Icon
              icon="solar:arrow-left-linear"
              className="text-xl"
            />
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

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
      >
        {/* Customer Information */}
        <div className="portal-card">
          <div className="portal-card-header">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                <Icon
                  icon="lucide:user-round"
                  className="h-5 w-5"
                />
              </div>

              <div>
                <h2 className="portal-card-title">
                  Customer Information
                </h2>

                <p className="portal-card-description">
                  Select the customer and order deadline.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="portal-field">
              <label className="portal-label">
                Customer*
              </label>

              <select
                value={form.customerId}
                onChange={(e) =>
                  updateField(
                    "customerId",
                    e.target.value
                  )
                }
                className="portal-input"
                required
              >
                <option value="">
                  Select customer
                </option>

                {customers.map((customer) => (
                  <option
                    key={customer._id}
                    value={customer._id}
                  >
                    {customer.name} - {customer.phone}
                  </option>
                ))}
              </select>

              {customers.length === 0 && (
                <p className="mt-1 text-[12px] leading-5 text-slate-500 dark:text-slate-400">
                  No customers found. Add a customer before
                  creating an order.
                </p>
              )}
            </div>

            {selectedCustomer && (
              <div className="overflow-hidden rounded-[12px] border border-primary-100 bg-primary-50/60 dark:border-primary-900 dark:bg-primary-950/20">
                <div className="flex items-center gap-3 border-b border-primary-100 px-4 py-3 dark:border-primary-900">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-600 text-[14px] font-bold text-white">
                    {selectedCustomer.name
                      ?.split(" ")
                      .map((word) => word[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-bold text-slate-950 dark:text-white">
                      {selectedCustomer.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[12px] text-slate-500 dark:text-slate-400">
                      {selectedCustomer.address || selectedCustomer.phone ||
                        "Not provided"}
                    </p>

                  </div>

                  <div className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <Icon
                      icon="lucide:check"
                      className="h-4 w-4"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="portal-field">
              <label className="portal-label">
                Order Deadline*
              </label>

              <div className="portal-input-wrap">
                <Icon
                  icon="lucide:calendar-days"
                  className="portal-input-icon"
                />

                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    updateField(
                      "deadline",
                      e.target.value
                    )
                  }
                  className="portal-input-with-icon"
                  required
                />
              </div>
            </div>
          </div>
        </div>
        {/* Payment Information */}
        <div className="portal-card order-3 xl:order-2">
          <div className="portal-card-header">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Icon
                  icon="lucide:wallet-cards"
                  className="h-5 w-5"
                />
              </div>

              <div>
                <h2 className="portal-card-title">
                  Payment Information
                </h2>

                <p className="portal-card-description">
                  Enter the total amount and advance
                  payment.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="portal-field">
                <label className="portal-label">
                  Total Amount*
                </label>

                <div className="portal-input-wrap">
                  <Icon
                    icon="lucide:banknote"
                    className="portal-input-icon"
                  />

                  <input
                    type="number"
                    min="0"
                    value={form.totalAmount}
                    onChange={(e) =>
                      updateField(
                        "totalAmount",
                        Number(e.target.value) || 0
                      )
                    }
                    className="portal-input-with-icon"
                    placeholder="Enter total amount"
                    required
                  />
                </div>
              </div>
              <div className="portal-field">
                <label className="portal-label">
                  Advance Paid
                </label>

                <div className="portal-input-wrap">
                  <Icon
                    icon="lucide:hand-coins"
                    className="portal-input-icon"
                  />

                  <input
                    type="number"
                    min="0"
                    value={form.advancePaid}
                    onChange={(e) =>
                      updateField(
                        "advancePaid",
                        Number(e.target.value) || 0
                      )
                    }
                    className="portal-input-with-icon"
                    placeholder="Enter advance amount"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* Total Amount */}
              <div className="rounded-[12px] border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-700 dark:bg-slate-950">
                <div className="flex items-center  gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                    <Icon
                      icon="lucide:receipt-text"
                      className="h-4 w-4"
                    />
                  </div>

                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
                      Total
                    </span>
                    <span className="truncate text-[16px] font-bold text-slate-950 dark:text-white sm:text-[18px]">
                      Rs.{" "}
                      {Number(
                        form.totalAmount
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Advance Paid */}
              <div className="rounded-[12px] border border-emerald-200 bg-emerald-50/70 px-4 py-4 dark:border-emerald-900 dark:bg-emerald-950/20">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <Icon
                      icon="lucide:circle-dollar-sign"
                      className="h-4 w-4"
                    />
                  </div>

                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-emerald-700 dark:text-emerald-300">
                      Advance
                    </span>
                    <span className="truncate text-[16px] font-bold text-emerald-700 dark:text-emerald-300 sm:text-[18px]">
                      Rs.{" "}
                      {Number(
                        form.advancePaid
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Remaining Amount */}
              <div
                className={`rounded-[12px] border px-4 py-4 ${remainingAmount > 0
                  ? "border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/20"
                  : "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/20"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] ${remainingAmount > 0
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                      }`}
                  >
                    <Icon
                      icon={
                        remainingAmount > 0
                          ? "lucide:wallet-minimal"
                          : "lucide:badge-check"
                      }
                      className="h-4 w-4"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.06em] ${remainingAmount > 0
                        ? "text-rose-700 dark:text-rose-300"
                        : "text-emerald-700 dark:text-emerald-300"
                        }`}
                    >
                      Remaining
                    </span>
                    <span
                      className={`truncate text-[16px] font-bold sm:text-[18px] ${remainingAmount > 0
                        ? "text-rose-700 dark:text-rose-300"
                        : "text-emerald-700 dark:text-emerald-300"
                        }`}
                    >
                      Rs.{" "}
                      {remainingAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`flex flex-col gap-3 rounded-[12px] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${paymentStatus === "Paid"
                ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/20"
                : paymentStatus === "Partial"
                  ? "border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/20"
                  : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950"
                }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${paymentStatus === "Paid"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                    : paymentStatus === "Partial"
                      ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                      : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                >
                  <Icon
                    icon={
                      paymentStatus === "Paid"
                        ? "lucide:circle-check-big"
                        : paymentStatus === "Partial"
                          ? "lucide:circle-dollar-sign"
                          : "lucide:circle-dashed"
                    }
                    className="h-4 w-4"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
                    Payment Status
                  </p>

                  <p className="mt-0.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    {paymentStatus === "Paid"
                      ? "Complete payment has been received."
                      : paymentStatus === "Partial"
                        ? "Advance received, balance is still pending."
                        : "No payment has been received yet."}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold ${paymentStatus === "Paid"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : paymentStatus === "Partial"
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                    : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
              >
                {paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Suits */}
        <div className="portal-card xl:col-span-2 order-2 xl:order-3">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">
                Suits
              </h2>

              <p className="portal-card-description">
                Add one or more suits included in this
                order.
              </p>
            </div>

            <button
              type="button"
              onClick={addSuit}
              className="portal-btn portal-btn-secondary shrink-0"
            >
              <Icon
                icon="lucide:plus"
                className="h-4 w-4"
              />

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
                    disabled={
                      form.suits.length === 1
                    }
                    aria-label={`Remove suit ${index + 1
                      }`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-slate-200 bg-white text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-red-400 dark:hover:border-red-900 dark:hover:bg-red-950/30"
                  >
                    <Icon
                      icon="lucide:trash-2"
                      className="h-4 w-4"
                    />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <div className="portal-field">
                    <label className="portal-label">
                      Suit Type*
                    </label>

                    <select
                      value={suit.suitType}
                      onChange={(e) =>
                        updateSuit(
                          index,
                          "suitType",
                          e.target.value
                        )
                      }
                      className="portal-input"
                      required
                    >
                      <option value="">Select suit type</option>

                      {suitTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="portal-field">
                    <label className="portal-label">
                      Cloth Color
                    </label>

                    <input
                      value={suit.clothColor}
                      type="color"
                      onChange={(e) =>
                        updateSuit(
                          index,
                          "clothColor",
                          e.target.value
                        )
                      }
                      className="portal-input"
                      placeholder="e.g. Navy Blue"
                    />
                  </div>

                  <div className="portal-field md:col-span-2 xl:col-span-1">
                    <label className="portal-label">
                      Cloth Details
                    </label>

                    <input
                      value={suit.clothDetails}
                      onChange={(e) =>
                        updateSuit(
                          index,
                          "clothDetails",
                          e.target.value
                        )
                      }
                      className="portal-input"
                      placeholder="Enter fabric or stitching details"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="order-4 xl:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/orders")}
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
                <Icon
                  icon="lucide:save"
                  className="h-5 w-5"
                />

                {id
                  ? "Update Order"
                  : "Save Order"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}