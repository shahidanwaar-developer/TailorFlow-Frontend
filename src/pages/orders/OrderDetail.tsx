import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { enqueueSnackbar } from "notistack";
import moment from "moment";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type {
  OrderCustomerType,
  OrderStatus,
  OrderType,
  PaymentStatus,
} from "../../lib/orderType";
import {
  get_order_by_id,
  update_order_status_by_id,
} from "../../DAL/order";
import { CustomLoader } from "../../components/CustomLoader";

const orderStatuses: OrderStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
  "Delivered",
];

const extractOrder = (response: any): OrderType | null => {
  if (response?.order?._id) return response.order;
  if (response?.data?._id) return response.data;
  if (response?._id) return response;
  return null;
};

const getCustomer = (order?: OrderType): Partial<OrderCustomerType> => {
  if (!order || typeof order.customerId !== "object") return {};
  return order.customerId;
};

const getWhatsAppNumber = (phone?: string) => {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
};

const getOrderStatusClass = (status?: OrderStatus) => {
  switch (status) {
    case "Delivered":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "Completed":
      return "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300";
    case "In Progress":
      return "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300";
    default:
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
  }
};

const getPaymentStatusClass = (status?: PaymentStatus) => {
  switch (status) {
    case "Paid":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "Partial":
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
    default:
      return "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300";
  }
};

export default function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const stateOrder = (
    state?.order && typeof state.order === "object" ? state.order : state
  ) as OrderType | undefined;

  const [order, setOrder] = useState<OrderType | null>(
    stateOrder?._id ? stateOrder : null
  );
  const [loading, setLoading] = useState(!stateOrder?._id);
  const [isStatusLoading, setIsStatusLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(
    stateOrder?.orderStatus || "Pending"
  );
  const [paymentDone, setPaymentDone] = useState(
    stateOrder?.paymentStatus === "Paid"
  );
  const [pendingAmount, setPendingAmount] = useState(
    Number(stateOrder?.remainingAmount) || 0
  );

  useEffect(() => {
    const loadOrder = async () => {
      if (stateOrder?._id) return;

      if (!id) {
        navigate("/orders");
        return;
      }

      try {
        setLoading(true);
        const response = await get_order_by_id(id);
        const record = extractOrder(response);

        if (!record) {
          enqueueSnackbar(response?.message || "Order not found", {
            variant: "error",
          });
          navigate("/orders");
          return;
        }

        setOrder(record);
        setSelectedStatus(record.orderStatus);
        setPaymentDone(record.paymentStatus === "Paid");
        setPendingAmount(Number(record.remainingAmount) || 0);
      } catch (error) {
        console.error("Load order detail error:", error);
        enqueueSnackbar("Unable to load order detail", {
          variant: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  const customer = useMemo(() => getCustomer(order || undefined), [order]);
  const whatsappNumber = getWhatsAppNumber(customer.phone);
  const overdue =
    order &&
    !["Completed", "Delivered"].includes(order.orderStatus) &&
    moment(order.deadline).isBefore(moment().startOf("day"));

  const updateStatus = async () => {
    if (!order?._id) return;

    const payload: {
      orderStatus: OrderStatus;
      paymentDone?: boolean;
      pendingAmount?: number;
    } = {
      orderStatus: selectedStatus,
    };

    if (selectedStatus === "Delivered") {
      payload.paymentDone = paymentDone;

      if (!paymentDone) {
        payload.pendingAmount = Math.max(Number(pendingAmount) || 0, 0);
      }
    }

    try {
      setIsStatusLoading(true);

      const response = await update_order_status_by_id(
        payload,
        order._id
      );
      const updatedOrder = extractOrder(response);

      if (!updatedOrder && response?.status !== 200) {
        enqueueSnackbar(
          response?.message || "Unable to update order status",
          { variant: "error" }
        );
        return;
      }

      setOrder(
        updatedOrder || {
          ...order,
          orderStatus: selectedStatus,
          deliveredAt:
            selectedStatus === "Delivered"
              ? new Date().toISOString()
              : order.deliveredAt,
          paymentStatus:
            selectedStatus === "Delivered" && paymentDone
              ? "Paid"
              : order.paymentStatus,
          remainingAmount:
            selectedStatus === "Delivered" && paymentDone
              ? 0
              : Number(pendingAmount),
        }
      );

      enqueueSnackbar(
        response?.message || "Order status updated successfully",
        { variant: "success" }
      );
    } catch (error) {
      console.error("Update status error:", error);
      enqueueSnackbar("Unable to update order status", {
        variant: "error",
      });
    } finally {
      setIsStatusLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[420px]">
        <CustomLoader />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="portal-container">
        <div className="portal-card py-12 text-center">
          <h1 className="portal-page-title">Order not found</h1>
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="portal-btn portal-btn-primary mt-5"
          >
            View Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-container pb-6">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="portal-icon-btn h-10 w-10"
            aria-label="Go back"
          >
            <Icon icon="solar:arrow-left-linear" className="text-xl" />
          </button>

          <div className="min-w-0">
            <h1 className="portal-page-title truncate">Order Detail</h1>
            <p className="portal-page-description">
              View order, suit, deadline, and payment information.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/edit-order/${order._id}`, {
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
        <section className="relative overflow-hidden rounded-[16px] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5 lg:p-6">
          <div className="pointer-events-none absolute right-0 top-0 h-full w-[35%] bg-gradient-to-l from-primary-50/80 to-transparent dark:from-primary-950/20" />

          <div className="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                Customer
              </p>
              <h2 className="mt-1 truncate text-[24px] font-bold text-slate-950 dark:text-white sm:text-[30px]">
                {customer.name || "Unknown customer"}
              </h2>
              <p className="mt-2 text-[13px] text-slate-500 dark:text-slate-400">
                Order #{String(order._id || "").slice(-8).toUpperCase()}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-[12px] font-bold ${getOrderStatusClass(
                    order.orderStatus
                  )}`}
                >
                  {order.orderStatus}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-[12px] font-bold ${getPaymentStatusClass(
                    order.paymentStatus
                  )}`}
                >
                  {order.paymentStatus}
                </span>

                {overdue && (
                  <span className="rounded-full bg-red-100 px-3 py-1 text-[12px] font-bold text-red-700 dark:bg-red-950/40 dark:text-red-300">
                    Overdue
                  </span>
                )}
              </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3 xl:w-auto xl:min-w-[450px]">
              {customer.phone && (
                <a
                  href={`tel:${customer.phone}`}
                  className="portal-btn portal-btn-secondary"
                >
                  <Icon icon="solar:phone-calling-linear" className="h-5 w-5" />
                  Call
                </a>
              )}

              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="portal-btn portal-btn-secondary"
                >
                  <Icon icon="logos:whatsapp-icon" className="h-5 w-5" />
                  WhatsApp
                </a>
              )}

              {customer.email && (
                <a
                  href={`mailto:${customer.email}`}
                  className="portal-btn portal-btn-secondary"
                >
                  <Icon icon="solar:letter-linear" className="h-5 w-5" />
                  Email
                </a>
              )}
            </div>
          </div>

          <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 dark:border-slate-700 sm:grid-cols-2 xl:grid-cols-4">
            <InfoTile
              label="Phone"
              value={customer.phone || "Not provided"}
            />
            <InfoTile
              label="Deadline"
              value={moment(order.deadline).format("DD MMM YYYY")}
              danger={Boolean(overdue)}
            />
            <InfoTile
              label="Created"
              value={
                order.createdAt
                  ? moment(order.createdAt).format("DD MMM YYYY, hh:mm A")
                  : "Not available"
              }
            />
            <InfoTile
              label="Delivered"
              value={
                order.deliveredAt
                  ? moment(order.deliveredAt).format("DD MMM YYYY, hh:mm A")
                  : "Not delivered"
              }
            />
          </div>
        </section>

        <section className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Payment Summary</h2>
              <p className="portal-card-description">
                Amount received and remaining balance.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <AmountCard
              label="Total Amount"
              value={order.totalAmount}
              icon="lucide:receipt-text"
            />
            <AmountCard
              label="Advance Paid"
              value={order.advancePaid}
              icon="lucide:badge-dollar-sign"
            />
            <AmountCard
              label="Remaining"
              value={order.remainingAmount}
              icon="lucide:wallet-cards"
              danger={Number(order.remainingAmount) > 0}
            />
          </div>
        </section>

        <section className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Suits</h2>
              <p className="portal-card-description">
                {order.suits.length}{" "}
                {order.suits.length === 1 ? "suit is" : "suits are"} included in
                this order.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {order.suits.map((suit, index) => (
              <article
                key={suit._id || index}
                className="rounded-[12px] border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/50"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[15px] font-bold text-slate-950 dark:text-white">
                    Suit {index + 1}
                  </h3>
                  <span className="rounded-full bg-primary-100 px-2.5 py-1 text-[11px] font-bold text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                    {suit.suitType || "Unnamed"}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <SuitValue
                    label="Cloth Color"
                    value={suit.clothColor || "Not provided"}
                  />
                  <SuitValue
                    label="Cloth Details"
                    value={suit.clothDetails || "Not provided"}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="portal-card">
          <div className="portal-card-header">
            <div>
              <h2 className="portal-card-title">Update Order Status</h2>
              <p className="portal-card-description">
                Use the delivery endpoint to update status and final payment.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <div className="portal-field">
              <label className="portal-label">Order Status</label>
              <select
                value={selectedStatus}
                onChange={(event) =>
                  setSelectedStatus(event.target.value as OrderStatus)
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
                    onChange={(event) => setPaymentDone(event.target.checked)}
                    className="portal-checkbox"
                  />
                  <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    Full payment received
                  </span>
                </label>

                {!paymentDone && (
                  <div className="portal-field">
                    <label className="portal-label">Pending Amount</label>
                    <input
                      type="number"
                      min="0"
                      value={pendingAmount}
                      onChange={(event) =>
                        setPendingAmount(Number(event.target.value) || 0)
                      }
                      className="portal-input"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] leading-6 text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                Payment fields are required only when marking the order as
                delivered.
              </div>
            )}

            <button
              type="button"
              onClick={updateStatus}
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

function InfoTile({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="rounded-[10px] bg-slate-50 px-4 py-3 dark:bg-slate-900/70">
      <p className="text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p
        className={[
          "mt-2 break-words text-[14px] font-bold",
          danger
            ? "text-red-600 dark:text-red-400"
            : "text-slate-950 dark:text-white",
        ].join(" ")}
      >
        {value}
      </p>
    </div>
  );
}

function AmountCard({
  label,
  value,
  icon,
  danger = false,
}: {
  label: string;
  value: number;
  icon: string;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[12px] border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/50">
      <div
        className={[
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px]",
          danger
            ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            : "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
        ].join(" ")}
      >
        <Icon icon={icon} className="h-5 w-5" />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 truncate text-[20px] font-bold text-slate-950 dark:text-white">
          Rs. {Number(value || 0).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function SuitValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 whitespace-pre-wrap break-words text-[13px] leading-6 text-slate-800 dark:text-slate-200">
        {value}
      </p>
    </div>
  );
}
