import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { enqueueSnackbar } from "notistack";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import type {
  OrderCustomerType,
  OrderStatus,
  OrderType,
  PaymentStatus,
  SuitType,
} from "../../lib/orderType";

import {
  get_order_by_id,
  update_order_status_by_id,
} from "../../DAL/order";

import { CustomLoader } from "../../components/CustomLoader";

interface OrderDetailProps {
  initialOrder?: Partial<OrderType>;
}

const orderStatuses: OrderStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
  "Delivered",
];

const formatDate = (value?: Date | string | null) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const formatDateOnly = (value?: Date | string | null) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatCurrency = (value?: number) => {
  return `Rs. ${Number(value || 0).toLocaleString()}`;
};

const getInitials = (name?: string) => {
  if (!name?.trim()) return "CU";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
};

const getWhatsAppNumber = (phone?: string) => {
  const digits = phone?.replace(/\D/g, "") || "";

  if (!digits) return "";

  if (digits.startsWith("0")) {
    return `92${digits.slice(1)}`;
  }

  return digits;
};

const getOrderStatusClass = (status?: OrderStatus) => {
  switch (status) {
    case "Delivered":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300";

    case "Completed":
      return "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300";

    case "In Progress":
      return "bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300";

    default:
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";
  }
};

const getPaymentStatusClass = (status?: PaymentStatus) => {
  switch (status) {
    case "Paid":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300";

    case "Partial":
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";

    default:
      return "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300";
  }
};

export default function OrderDetail({
  initialOrder,
}: OrderDetailProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { state } = useLocation();

  const locationOrder =
    state?.order && typeof state.order === "object"
      ? state.order
      : state;

  const [order, setOrder] = useState<Partial<OrderType>>({
    ...initialOrder,
    ...(locationOrder || {}),
  });

  const [isPageLoading, setIsPageLoading] = useState(false);
  const [isStatusLoading, setIsStatusLoading] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(
    order.orderStatus || "Pending"
  );

  const [paymentDone, setPaymentDone] = useState(
    order.paymentStatus === "Paid"
  );

  const [pendingAmount, setPendingAmount] = useState(
    Number(order.remainingAmount) || 0
  );

  const customer =
    order.customerId && typeof order.customerId === "object"
      ? (order.customerId as Partial<OrderCustomerType>)
      : {};

  const orderId = order._id || id;
  const suits = order.suits || [];

  const whatsappNumber = getWhatsAppNumber(customer.phone);

  const hasQuickContact = Boolean(
    customer.phone || customer.email || whatsappNumber
  );

  const deadlineTime = order.deadline
    ? new Date(order.deadline).getTime()
    : Number.NaN;

  const isOverdue =
    !Number.isNaN(deadlineTime) &&
    !["Completed", "Delivered"].includes(
      order.orderStatus || "Pending"
    ) &&
    deadlineTime < new Date().setHours(0, 0, 0, 0);

  const orderNumber =
    String(orderId || "").slice(-8).toUpperCase() || "—";

  async function getOrderDetail() {
    if (!id) return;

    setIsPageLoading(true);

    const response = await get_order_by_id(id);

    console.log(response, "Order detail API response.......");

    if (response?.status === 200 || response?.status === 201) {
      const orderData = response?.order || response?.data || response;

      setOrder(orderData);
      setSelectedStatus(orderData?.orderStatus || "Pending");
      setPaymentDone(orderData?.paymentStatus === "Paid");
      setPendingAmount(Number(orderData?.remainingAmount) || 0);
    } else {
      enqueueSnackbar(
        response?.message || "Cannot get order detail",
        {
          variant: "error",
        }
      );
    }

    setIsPageLoading(false);
  }

  const handleStatusUpdate = async () => {
    if (!orderId) return;

    if (
      selectedStatus === "Delivered" &&
      !paymentDone &&
      Number(pendingAmount) < 0
    ) {
      enqueueSnackbar("Pending amount cannot be negative", {
        variant: "warning",
      });

      return;
    }

    if (
      selectedStatus === "Delivered" &&
      !paymentDone &&
      Number(pendingAmount) > Number(order.totalAmount || 0)
    ) {
      enqueueSnackbar(
        "Pending amount cannot be greater than total amount",
        {
          variant: "warning",
        }
      );

      return;
    }

    setIsStatusLoading(true);

    const statusObject: {
      orderStatus: OrderStatus;
      paymentDone?: boolean;
      pendingAmount?: number;
    } = {
      orderStatus: selectedStatus,
    };

    if (selectedStatus === "Delivered") {
      statusObject.paymentDone = paymentDone;

      if (!paymentDone) {
        statusObject.pendingAmount = Number(pendingAmount) || 0;
      }
    }

    console.log(statusObject, "Order status object.......");

    const response = await update_order_status_by_id(
      statusObject,
      orderId
    );

    console.log(response, "Order status API response.......");

    if (response?.status === 200 || response?.status === 201) {
      const updatedOrder =
        response?.order ||
        response?.data ||
        (response?._id ? response : null);

      if (updatedOrder) {
        setOrder((prev) => ({
          ...prev,
          ...updatedOrder,
        }));

        setPaymentDone(updatedOrder.paymentStatus === "Paid");
        setPendingAmount(Number(updatedOrder.remainingAmount) || 0);
      } else {
        const totalAmount = Number(order.totalAmount || 0);

        const updatedRemainingAmount =
          selectedStatus === "Delivered"
            ? paymentDone
              ? 0
              : Number(pendingAmount) || 0
            : Number(order.remainingAmount) || 0;

        const updatedAdvancePaid =
          selectedStatus === "Delivered"
            ? paymentDone
              ? totalAmount
              : Math.max(totalAmount - updatedRemainingAmount, 0)
            : Number(order.advancePaid) || 0;

        const updatedPaymentStatus: PaymentStatus | undefined =
          selectedStatus === "Delivered"
            ? paymentDone || updatedRemainingAmount === 0
              ? "Paid"
              : updatedAdvancePaid > 0
                ? "Partial"
                : "Unpaid"
            : order.paymentStatus;

        setOrder((prev) => ({
          ...prev,
          orderStatus: selectedStatus,
          paymentStatus: updatedPaymentStatus,
          remainingAmount: updatedRemainingAmount,
          advancePaid: updatedAdvancePaid,
          deliveredAt:
            selectedStatus === "Delivered"
              ? new Date()
              : prev.deliveredAt,
        }));
      }

      enqueueSnackbar(
        response?.message || "Order status updated successfully",
        {
          variant: "success",
        }
      );
    } else {
      enqueueSnackbar(
        response?.message || "Cannot update order status",
        {
          variant: "error",
        }
      );
    }

    setIsStatusLoading(false);
  };

  useEffect(() => {
    if (!locationOrder?._id && !initialOrder?._id && id) {
      getOrderDetail();
    }
  }, [id]);

  useEffect(() => {
    setSelectedStatus(order.orderStatus || "Pending");
    setPaymentDone(order.paymentStatus === "Paid");
    setPendingAmount(Number(order.remainingAmount) || 0);
  }, [
    order.orderStatus,
    order.paymentStatus,
    order.remainingAmount,
  ]);

  if (isPageLoading) {
    return (
      <div className="h-[420px]">
        <CustomLoader />
      </div>
    );
  }

  if (!orderId && !customer.name) {
    return (
      <div className="portal-container">
        <div className="flex min-h-[65vh] items-center justify-center px-2">
          <div className="w-full max-w-xl rounded-[16px] border border-slate-200 bg-white px-5 py-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Icon icon="lucide:clipboard-x" className="h-7 w-7" />
            </div>

            <h1 className="mt-4 text-[22px] font-bold text-slate-950 dark:text-white sm:text-[26px]">
              Order details not found
            </h1>

            <p className="mx-auto mt-3 max-w-md text-[13px] leading-6 text-slate-500 dark:text-slate-400 sm:text-[14px]">
              Open this page from the order list or load the order record using
              its ID.
            </p>

            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="portal-btn portal-btn-primary mt-6 w-full sm:w-auto"
            >
              View Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-container pb-6">
      <div className="mb-2 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            <h1 className="portal-page-title truncate">Order Detail</h1>

            <p className="portal-page-description">
              View customer, suits, payment, deadline, and order status
              information.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/edit-order/${orderId}`, {
              state: order,
            })
          }
          className="portal-btn portal-btn-primary w-full sm:w-auto"
        >
          <Icon icon="lucide:pencil" className="h-4 w-4" />
          Edit Order
        </button>
      </div>

      <div className="space-y-4">
        <section className="relative overflow-hidden rounded-[16px] border border-slate-200 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.06)] dark:border-slate-700 dark:bg-slate-800">
          <div className="pointer-events-none absolute right-0 top-0 h-full w-[36%] bg-gradient-to-l from-primary-50/80 to-transparent dark:from-primary-950/20" />

          <div className="p-4 sm:p-5 lg:p-6">
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-600 text-[17px] font-bold text-white shadow-sm shadow-primary-600/25 sm:h-16 sm:w-16 sm:text-[19px]">
                  {getInitials(customer.name)}
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    Customer
                  </p>

                  <h2 className="mt-1 truncate text-[23px] font-bold tracking-[-0.025em] text-slate-950 dark:text-white sm:text-[30px]">
                    {customer.name || "Unnamed Customer"}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] font-medium text-slate-500 dark:text-slate-400 sm:text-[13px]">
                    <span className="inline-flex items-center gap-2">
                      <Icon icon="lucide:hash" className="h-4 w-4 shrink-0" />
                      Order {orderNumber}
                    </span>

                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${getOrderStatusClass(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || "Pending"}
                    </span>

                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${getPaymentStatusClass(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus || "Unpaid"}
                    </span>

                    {isOverdue && (
                      <span className="inline-flex rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                        Overdue
                      </span>
                    )}

                    <span className="hidden h-5 w-px bg-slate-200 dark:bg-slate-700 sm:block" />

                    <span className="inline-flex min-w-0 items-center gap-2">
                      <Icon
                        icon="solar:clock-circle-linear"
                        className="h-4 w-4 shrink-0"
                      />

                      <span>Updated</span>

                      <strong className="truncate font-semibold text-primary-600 dark:text-primary-300">
                        {formatDate(order.updatedAt)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {hasQuickContact && (
                <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3 lg:w-auto lg:min-w-[450px]">
                  {customer.phone && (
                    <a
                      href={`tel:${customer.phone}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-primary-100 bg-primary-50/70 px-4 text-[13px] font-bold text-primary-700 transition hover:border-primary-200 hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/30 dark:text-primary-300 dark:hover:bg-primary-950/50"
                    >
                      <Icon
                        icon="solar:phone-calling-linear"
                        className="h-5 w-5 shrink-0"
                      />
                      Call
                    </a>
                  )}

                  {customer.phone && whatsappNumber && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-emerald-100 bg-emerald-50/80 px-4 text-[13px] font-bold text-emerald-700 transition hover:border-emerald-200 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                    >
                      <Icon
                        icon="logos:whatsapp-icon"
                        className="h-5 w-5 shrink-0"
                      />
                      WhatsApp
                    </a>
                  )}

                  {customer.email && (
                    <a
                      href={`mailto:${customer.email}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-blue-100 bg-blue-50/80 px-4 text-[13px] font-bold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300 dark:hover:bg-blue-950/50"
                    >
                      <Icon
                        icon="solar:letter-linear"
                        className="h-5 w-5 shrink-0"
                      />
                      Email
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 divide-y divide-slate-100 border-t border-slate-100 pt-4 dark:divide-slate-700 dark:border-slate-600 md:grid-cols-3 md:divide-x md:divide-y-0">
              <ContactItem
                label="Phone"
                value={customer.phone || "Not provided"}
                href={customer.phone ? `tel:${customer.phone}` : undefined}
              />

              <ContactItem
                label="Email"
                value={customer.email || "Not provided"}
                href={customer.email ? `mailto:${customer.email}` : undefined}
              />

              <ContactItem
                label="Address"
                value={customer.address || "Not provided"}
              />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-[16px] border border-slate-200 bg-white p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:border-slate-700 dark:bg-slate-800 sm:p-5 lg:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                <Icon icon="lucide:clipboard-list" className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <h2 className="text-[17px] font-bold text-slate-950 dark:text-white">
                  Order Information
                </h2>

                <p className="mt-1 text-[13px] leading-5 text-slate-500 dark:text-slate-400">
                  Deadline and order timeline details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InformationCard
                label="Deadline"
                value={formatDateOnly(order.deadline)}
                icon="lucide:calendar-days"
                danger={isOverdue}
              />

              <InformationCard
                label="Total Suits"
                value={`${suits.length} ${
                  suits.length === 1 ? "Suit" : "Suits"
                }`}
                icon="lucide:scissors"
              />

              <InformationCard
                label="Created At"
                value={formatDate(order.createdAt)}
                icon="lucide:calendar-plus"
              />

              <InformationCard
                label="Delivered At"
                value={
                  order.deliveredAt
                    ? formatDate(order.deliveredAt)
                    : "Not delivered"
                }
                icon="lucide:package-check"
              />
            </div>
          </section>

          <section className="rounded-[16px] border border-slate-200 bg-white p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:border-slate-700 dark:bg-slate-800 sm:p-5 lg:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Icon icon="lucide:wallet-cards" className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <h2 className="text-[17px] font-bold text-slate-950 dark:text-white">
                  Payment Summary
                </h2>

                <p className="mt-1 text-[13px] leading-5 text-slate-500 dark:text-slate-400">
                  Total, received, and pending payment.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <AmountCard
                label="Total Amount"
                value={order.totalAmount || 0}
                icon="lucide:receipt-text"
                tone="primary"
              />

              <AmountCard
                label="Advance Paid"
                value={order.advancePaid || 0}
                icon="lucide:hand-coins"
                tone="success"
              />

              <AmountCard
                label="Remaining"
                value={order.remainingAmount || 0}
                icon="lucide:wallet-minimal"
                tone={
                  Number(order.remainingAmount || 0) > 0
                    ? "danger"
                    : "success"
                }
              />
            </div>

            <div
              className={`mt-4 flex flex-col gap-3 rounded-[12px] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                order.paymentStatus === "Paid"
                  ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/20"
                  : order.paymentStatus === "Partial"
                    ? "border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/20"
                    : "border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/20"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    order.paymentStatus === "Paid"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : order.paymentStatus === "Partial"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                        : "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                  }`}
                >
                  <Icon
                    icon={
                      order.paymentStatus === "Paid"
                        ? "lucide:circle-check-big"
                        : order.paymentStatus === "Partial"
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
                    {order.paymentStatus === "Paid"
                      ? "Complete payment has been received."
                      : order.paymentStatus === "Partial"
                        ? "Advance received, balance is still pending."
                        : "No payment has been received yet."}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold ${getPaymentStatusClass(
                  order.paymentStatus
                )}`}
              >
                {order.paymentStatus || "Unpaid"}
              </span>
            </div>
          </section>
        </div>

        <section className="rounded-[16px] border border-slate-200 bg-white p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:border-slate-700 dark:bg-slate-800 sm:p-5 lg:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
              <Icon icon="lucide:scissors" className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-[17px] font-bold text-slate-950 dark:text-white">
                Suits
              </h2>

              <p className="mt-1 text-[13px] leading-5 text-slate-500 dark:text-slate-400">
                {suits.length} {suits.length === 1 ? "suit is" : "suits are"}{" "}
                included in this order.
              </p>
            </div>
          </div>

          {suits.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-950/50">
              <Icon icon="lucide:shirt" className="mx-auto h-8 w-8 text-slate-400" />

              <p className="mt-3 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
                No suits added to this order.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {suits.map((suit: SuitType, index: number) => (
                <SuitCard
                  key={suit._id || index}
                  suit={suit}
                  index={index}
                />
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[16px] border border-slate-200 bg-white p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:border-slate-700 dark:bg-slate-800 sm:p-5 lg:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
              <Icon icon="lucide:refresh-cw" className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-[17px] font-bold text-slate-950 dark:text-white">
                Update Order Status
              </h2>

              <p className="mt-1 text-[13px] leading-5 text-slate-500 dark:text-slate-400">
                Change the current order stage and finalize payment at delivery.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <div className="portal-field">
              <label className="portal-label">Order Status</label>

              <select
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as OrderStatus)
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

            {selectedStatus === "Delivered" ? (
              <div className="space-y-3">
                <label className="flex items-center gap-3 rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-700 dark:bg-slate-950">
                  <input
                    type="checkbox"
                    checked={paymentDone}
                    onChange={(e) => setPaymentDone(e.target.checked)}
                    className="portal-checkbox"
                  />

                  <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Full payment received
                  </span>
                </label>

                {!paymentDone && (
                  <div className="portal-field">
                    <label className="portal-label">Pending Amount</label>

                    <div className="portal-input-wrap">
                      <Icon
                        icon="lucide:wallet-minimal"
                        className="portal-input-icon"
                      />

                      <input
                        type="number"
                        min="0"
                        value={pendingAmount}
                        onChange={(e) =>
                          setPendingAmount(Number(e.target.value) || 0)
                        }
                        className="portal-input-with-icon"
                        placeholder="Enter pending amount"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex min-h-10 items-center rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] leading-6 text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                Payment completion is required only when marking the order as
                delivered.
              </div>
            )}

            <button
              type="button"
              onClick={handleStatusUpdate}
              disabled={isStatusLoading}
              className="portal-btn portal-btn-primary w-full lg:w-auto"
            >
              {isStatusLoading ? (
                <>
                  <span className="portal-loader" />
                  Updating...
                </>
              ) : (
                <>
                  <Icon icon="lucide:refresh-cw" className="h-4 w-4" />
                  Update Status
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

interface ContactItemProps {
  label: string;
  value: string;
  href?: string;
}

function ContactItem({ label, value, href }: ContactItemProps) {
  const content = (
    <>
      <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
        {label}
      </span>

      <span className="mt-2 block break-words text-[14px] font-semibold leading-6 text-slate-950 dark:text-white">
        {value}
      </span>
    </>
  );

  const className =
    "min-w-0 px-0 py-3 first:pt-0 last:pb-0 md:px-6 md:py-1 md:first:pl-0 md:last:pr-0";

  return href ? (
    <a
      href={href}
      className={`${className} transition-colors hover:text-primary-600 dark:hover:text-primary-300`}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

interface InformationCardProps {
  label: string;
  value: string;
  icon: string;
  danger?: boolean;
}

function InformationCard({
  label,
  value,
  icon,
  danger = false,
}: InformationCardProps) {
  return (
    <div className="flex items-start gap-3 rounded-[12px] border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/50">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] ${
          danger
            ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            : "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300"
        }`}
      >
        <Icon icon={icon} className="h-4 w-4" />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
          {label}
        </p>

        <p
          className={`mt-1 break-words text-[13px] font-bold leading-5 ${
            danger
              ? "text-rose-700 dark:text-rose-300"
              : "text-slate-950 dark:text-white"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

interface AmountCardProps {
  label: string;
  value: number;
  icon: string;
  tone: "primary" | "success" | "danger";
}

function AmountCard({
  label,
  value,
  icon,
  tone,
}: AmountCardProps) {
  const toneClasses = {
    primary: {
      wrapper:
        "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950",
      icon:
        "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
      text: "text-slate-950 dark:text-white",
    },

    success: {
      wrapper:
        "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/20",
      icon:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
      text: "text-emerald-700 dark:text-emerald-300",
    },

    danger: {
      wrapper:
        "border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/20",
      icon:
        "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
      text: "text-rose-700 dark:text-rose-300",
    },
  };

  const classes = toneClasses[tone];

  return (
    <div className={`rounded-[12px] border px-4 py-4 ${classes.wrapper}`}>
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] ${classes.icon}`}
        >
          <Icon icon={icon} className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
            {label}
          </p>

          <p
            className={`truncate text-[16px] font-bold sm:text-[18px] ${classes.text}`}
          >
            {formatCurrency(value)}
          </p>
        </div>
      </div>
    </div>
  );
}

interface SuitCardProps {
  suit: SuitType;
  index: number;
}

function SuitCard({ suit, index }: SuitCardProps) {
  return (
    <article className="overflow-hidden rounded-[12px] border border-slate-200 bg-white shadow-sm transition hover:border-primary-200 hover:shadow-md dark:border-slate-600 dark:bg-slate-900/80 dark:hover:border-primary-900">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/50">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
            <Icon icon="lucide:scissors" className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
              Suit {index + 1}
            </p>

            <h3 className="truncate text-[14px] font-bold text-slate-950 dark:text-white">
              {suit.suitType || "Unnamed Suit"}
            </h3>
          </div>
        </div>

        {suit.clothColor && (
          <div
            title={suit.clothColor}
            className="h-8 w-8 shrink-0 rounded-full border-4 border-white shadow-[0_0_0_1px_rgba(148,163,184,0.55)] dark:border-slate-900"
            style={{
              backgroundColor: suit.clothColor,
            }}
          />
        )}
      </div>

      <div className="space-y-4 p-4">
        <SuitValue
          label="Cloth Color"
          value={suit.clothColor || "Not provided"}
          color={suit.clothColor}
        />

        <SuitValue
          label="Cloth Details"
          value={suit.clothDetails?.trim() || "No cloth details added."}
        />
      </div>
    </article>
  );
}

interface SuitValueProps {
  label: string;
  value: string;
  color?: string;
}

function SuitValue({ label, value, color }: SuitValueProps) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <div className="mt-1 flex items-start gap-2">
        {color && (
          <span
            className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300 dark:border-slate-600"
            style={{
              backgroundColor: color,
            }}
          />
        )}

        <p className="whitespace-pre-wrap break-words text-[13px] leading-6 text-slate-800 dark:text-slate-200">
          {value}
        </p>
      </div>
    </div>
  );
}
