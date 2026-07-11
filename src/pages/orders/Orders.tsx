import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { enqueueSnackbar } from "notistack";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import type {
  OrderCustomerType,
  OrderStatus,
  OrderType,
  PaymentStatus,
} from "../../lib/orderType";
import {
  delete_order_by_id,
  get_all_orders_list,
} from "../../DAL/order";
import { CustomLoader } from "../../components/CustomLoader";
import ConfirmationModal from "../../components/ConfirmationModal";

const orderStatuses: Array<"all" | OrderStatus> = [
  "all",
  "Pending",
  "In Progress",
  "Completed",
  "Delivered",
];

const paymentStatuses: Array<"all" | PaymentStatus> = [
  "all",
  "Unpaid",
  "Partial",
  "Paid",
];

const extractOrders = (response: any): OrderType[] => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.orders)) return response.orders;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getCustomer = (order: OrderType): Partial<OrderCustomerType> => {
  return typeof order.customerId === "object" && order.customerId
    ? order.customerId
    : {};
};

const getStatusClass = (status: OrderStatus) => {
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

const getPaymentClass = (status: PaymentStatus) => {
  switch (status) {
    case "Paid":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "Partial":
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
    default:
      return "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300";
  }
};

const isOrderOverdue = (order: OrderType) => {
  if (["Completed", "Delivered"].includes(order.orderStatus)) return false;
  return moment(order.deadline).isBefore(moment().startOf("day"));
};

export default function OrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [paymentFilter, setPaymentFilter] =
    useState<"all" | PaymentStatus>("all");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);

  const loadOrders = async () => {
    try {
      setLoading(true);

      const response = await get_all_orders_list();
      const records = extractOrders(response);

      if (
        Array.isArray(response) ||
        Array.isArray(response?.orders) ||
        Array.isArray(response?.data) ||
        response?.status === 200
      ) {
        setOrders(records);
        return;
      }

      enqueueSnackbar(response?.message || "Unable to load orders", {
        variant: "error",
      });
    } catch (error) {
      console.error("Load orders error:", error);
      enqueueSnackbar("Unable to load orders", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders.filter((order) => {
      const customer = getCustomer(order);
      const suitText = order.suits
        .map(
          (suit) =>
            `${suit.suitType} ${suit.clothColor} ${suit.clothDetails}`
        )
        .join(" ");

      const matchesSearch =
        !normalizedSearch ||
        [
          order._id,
          customer.name,
          customer.phone,
          customer.email,
          suitText,
          order.orderStatus,
          order.paymentStatus,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(normalizedSearch)
        );

      const matchesStatus =
        statusFilter === "all" || order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "all" || order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const stats = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((order) => order.orderStatus === "Pending").length,
      progress: orders.filter(
        (order) => order.orderStatus === "In Progress"
      ).length,
      pendingPayment: orders.reduce(
        (sum, order) => sum + Number(order.remainingAmount || 0),
        0
      ),
    }),
    [orders]
  );

  const handleConfirmDelete = async () => {
    if (!selectedOrder?._id) return;

    try {
      setIsDeleteLoading(true);
      const response = await delete_order_by_id(selectedOrder._id);

      const success =
        response?.status === 200 ||
        String(response?.message || "")
          .toLowerCase()
          .includes("deleted successfully");

      if (!success) {
        enqueueSnackbar(response?.message || "Unable to delete order", {
          variant: "error",
        });
        return;
      }

      setOrders((previous) =>
        previous.filter((order) => order._id !== selectedOrder._id)
      );
      setShowDeleteModal(false);
      setSelectedOrder(null);

      enqueueSnackbar(
        response?.message || "Order deleted successfully",
        { variant: "success" }
      );
    } catch (error) {
      console.error("Delete order error:", error);
      enqueueSnackbar("Unable to delete order", { variant: "error" });
    } finally {
      setIsDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[420px]">
        <CustomLoader />
      </div>
    );
  }

  return (
    <>
      <div className="portal-container pb-6">
        <div className="mb-4 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h1 className="portal-page-title">All Orders</h1>
            <p className="portal-page-description">
              Manage customer orders, deadlines, statuses, and payments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/add-order")}
            className="portal-btn portal-btn-primary w-full sm:w-auto"
          >
            <Icon icon="lucide:plus" className="h-5 w-5" />
            Add Order
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
          {[
            {
              label: "Total Orders",
              value: stats.total,
              icon: "lucide:clipboard-list",
              iconClass:
                "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
            },
            {
              label: "Pending",
              value: stats.pending,
              icon: "lucide:clock-3",
              iconClass:
                "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
            },
            {
              label: "In Progress",
              value: stats.progress,
              icon: "lucide:scissors",
              iconClass:
                "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
            },
            {
              label: "Pending Payment",
              value: `Rs. ${stats.pendingPayment.toLocaleString()}`,
              icon: "lucide:wallet-cards",
              iconClass:
                "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
            },
          ].map((card) => (
            <div
              key={card.label}
              className="portal-card flex items-center gap-3 p-3 sm:p-5"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${card.iconClass}`}
              >
                <Icon icon={card.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-[18px] font-bold leading-none text-slate-950 dark:text-white sm:text-[25px]">
                  {card.value}
                </h3>
                <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-[13px]">
                  {card.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="portal-card mb-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1fr_210px_210px]">
            <div className="portal-input-wrap">
              <Icon icon="lucide:search" className="portal-input-icon" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customer, phone, suit, or order ID..."
                className="portal-input-with-icon"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | OrderStatus)
              }
              className="portal-input"
            >
              {orderStatuses.map((status) => (
                <option key={status} value={status}>
                  {status === "all" ? "All order statuses" : status}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(event) =>
                setPaymentFilter(event.target.value as "all" | PaymentStatus)
              }
              className="portal-input"
            >
              {paymentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status === "all" ? "All payment statuses" : status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="portal-table-wrap hidden lg:block">
          <table className="portal-table min-w-[1180px]">
            <thead className="portal-table-head">
              <tr>
                <th className="portal-table-th">Customer</th>
                <th className="portal-table-th">Suits</th>
                <th className="portal-table-th">Deadline</th>
                <th className="portal-table-th">Order Status</th>
                <th className="portal-table-th">Payment</th>
                <th className="portal-table-th">Total</th>
                <th className="portal-table-th">Remaining</th>
                <th className="portal-table-th text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {!filteredOrders.length ? (
                <tr>
                  <td colSpan={8} className="px-4 py-14">
                    <EmptyOrders
                      onAdd={() => navigate("/add-order")}
                      hasFilters={Boolean(
                        search ||
                          statusFilter !== "all" ||
                          paymentFilter !== "all"
                      )}
                    />
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const customer = getCustomer(order);
                  const overdue = isOrderOverdue(order);

                  return (
                    <tr key={order._id} className="portal-table-tr">
                      <td className="portal-table-td">
                        <div>
                          <p className="font-bold text-slate-950 dark:text-white">
                            {customer.name || "Unknown customer"}
                          </p>
                          <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                            {customer.phone || "No phone"}
                          </p>
                        </div>
                      </td>

                      <td className="portal-table-td">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {order.suits.length}
                        </span>
                        <span className="ml-1 text-slate-500">
                          {order.suits.length === 1 ? "suit" : "suits"}
                        </span>
                      </td>

                      <td className="portal-table-td">
                        <div>
                          <p
                            className={
                              overdue
                                ? "font-bold text-red-600 dark:text-red-400"
                                : "font-semibold text-slate-800 dark:text-slate-200"
                            }
                          >
                            {moment(order.deadline).format("DD MMM YYYY")}
                          </p>
                          {overdue && (
                            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.05em] text-red-500">
                              Overdue
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="portal-table-td">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-[12px] font-bold ${getStatusClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>

                      <td className="portal-table-td">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-[12px] font-bold ${getPaymentClass(
                            order.paymentStatus
                          )}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>

                      <td className="portal-table-td font-semibold text-slate-900 dark:text-white">
                        Rs. {Number(order.totalAmount).toLocaleString()}
                      </td>

                      <td className="portal-table-td font-semibold text-slate-900 dark:text-white">
                        Rs. {Number(order.remainingAmount).toLocaleString()}
                      </td>

                      <td className="portal-table-td">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/order-detail/${order._id}`, {
                                state: order,
                              })
                            }
                            className="portal-icon-btn text-blue-600 dark:text-blue-400"
                            aria-label="View order"
                          >
                            <Icon icon="lucide:eye" className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/edit-order/${order._id}`, {
                                state: order,
                              })
                            }
                            className="portal-icon-btn text-primary-600 dark:text-primary-400"
                            aria-label="Edit order"
                          >
                            <Icon icon="lucide:pencil" className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowDeleteModal(true);
                            }}
                            className="portal-icon-btn text-red-600 dark:text-red-400"
                            aria-label="Delete order"
                          >
                            <Icon icon="lucide:trash-2" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800">
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>
        </div>

        <div className="space-y-3 lg:hidden">
          {!filteredOrders.length ? (
            <div className="portal-card">
              <EmptyOrders
                onAdd={() => navigate("/add-order")}
                hasFilters={Boolean(
                  search ||
                    statusFilter !== "all" ||
                    paymentFilter !== "all"
                )}
              />
            </div>
          ) : (
            filteredOrders.map((order) => {
              const customer = getCustomer(order);
              const overdue = isOrderOverdue(order);

              return (
                <article key={order._id} className="portal-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-bold text-slate-950 dark:text-white">
                        {customer.name || "Unknown customer"}
                      </h3>
                      <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                        {customer.phone || "No phone"} · {order.suits.length}{" "}
                        {order.suits.length === 1 ? "suit" : "suits"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${getStatusClass(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <MobileValue
                      label="Deadline"
                      value={moment(order.deadline).format("DD MMM YYYY")}
                      danger={overdue}
                    />
                    <MobileValue
                      label="Payment"
                      value={order.paymentStatus}
                    />
                    <MobileValue
                      label="Total"
                      value={`Rs. ${Number(
                        order.totalAmount
                      ).toLocaleString()}`}
                    />
                    <MobileValue
                      label="Remaining"
                      value={`Rs. ${Number(
                        order.remainingAmount
                      ).toLocaleString()}`}
                    />
                  </div>

                  <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/order-detail/${order._id}`, {
                          state: order,
                        })
                      }
                      className="portal-icon-btn text-blue-600 dark:text-blue-400"
                    >
                      <Icon icon="lucide:eye" className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/edit-order/${order._id}`, {
                          state: order,
                        })
                      }
                      className="portal-icon-btn text-primary-600 dark:text-primary-400"
                    >
                      <Icon icon="lucide:pencil" className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowDeleteModal(true);
                      }}
                      className="portal-icon-btn text-red-600 dark:text-red-400"
                    >
                      <Icon icon="lucide:trash-2" className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={showDeleteModal}
        isLoading={isDeleteLoading}
        onClose={() => {
          if (isDeleteLoading) return;
          setShowDeleteModal(false);
          setSelectedOrder(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Order"
        message="Are you sure you want to delete this order? This action cannot be undone."
        confirmText="Delete Order"
        cancelText="Cancel"
        type="danger"
        icon="lucide:trash-2"
      />
    </>
  );
}

function EmptyOrders({
  onAdd,
  hasFilters,
}: {
  onAdd: () => void;
  hasFilters: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <Icon
          icon={hasFilters ? "lucide:search-x" : "lucide:clipboard-x"}
          className="h-7 w-7"
        />
      </div>

      <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
        {hasFilters ? "No matching orders" : "No orders added"}
      </h3>

      <p className="mt-1 max-w-[360px] text-[13px] leading-6 text-slate-500 dark:text-slate-400">
        {hasFilters
          ? "Change the search or filters to find another order."
          : "Create the first tailoring order for one of your customers."}
      </p>

      {!hasFilters && (
        <button
          type="button"
          onClick={onAdd}
          className="portal-btn portal-btn-primary mt-4"
        >
          <Icon icon="lucide:plus" className="h-5 w-5" />
          Add Order
        </button>
      )}
    </div>
  );
}

function MobileValue({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="rounded-[10px] bg-slate-50 px-3 py-2.5 dark:bg-slate-950/70">
      <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p
        className={[
          "mt-1 truncate text-[13px] font-bold",
          danger
            ? "text-red-600 dark:text-red-400"
            : "text-slate-900 dark:text-white",
        ].join(" ")}
      >
        {value}
      </p>
    </div>
  );
}
