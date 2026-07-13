import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import moment from "moment";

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
import CustomModal from "../../components/CustomModal";
import UpdateOrderStatus from "./UpdateStatus";

const avatarColors = [
  "bg-primary-100 text-primary-700",
  "bg-green-100 text-green-700",
  "bg-pink-100 text-pink-700",
  "bg-blue-100 text-blue-700",
  "bg-orange-100 text-orange-700",
  "bg-violet-100 text-violet-700",
  "bg-cyan-100 text-cyan-700",
];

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

function getInitials(name?: string) {
  if (!name) return "CU";

  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getCustomer(
  order?: OrderType | null
): Partial<OrderCustomerType> {
  if (
    order &&
    typeof order.customerId === "object" &&
    order.customerId
  ) {
    return order.customerId;
  }

  return {};
}

function getStatusClass(status: OrderStatus) {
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
}

function getPaymentClass(status: PaymentStatus) {
  switch (status) {
    case "Paid":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";

    case "Partial":
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";

    default:
      return "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300";
  }
}

function isOrderOverdue(order: OrderType) {
  if (
    ["Completed", "Delivered"].includes(
      order.orderStatus
    )
  ) {
    return false;
  }

  return moment(order.deadline).isBefore(
    moment().startOf("day")
  );
}

export default function OrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"all" | OrderStatus>("all");

  const [paymentFilter, setPaymentFilter] =
    useState<"all" | PaymentStatus>("all");

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);
  const [statusModal, setStatusModal] =
    useState(false);

  const [isBtnLoading, setIsBtnLoading] =
    useState(false);

  const [selectedOrder, setSelectedOrder] =
    useState<OrderType | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customer = getCustomer(order);
      const searchValue = search.toLowerCase();

      const suitsText = (order.suits || [])
        .map(
          (suit) =>
            `${suit.suitType} ${suit.clothColor} ${suit.clothDetails}`
        )
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        String(customer.name || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(customer.phone || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(customer.email || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(order._id || "")
          .toLowerCase()
          .includes(searchValue) ||
        suitsText.includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        order.paymentStatus === paymentFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPayment
      );
    });
  }, [
    orders,
    search,
    statusFilter,
    paymentFilter,
  ]);

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "Pending"
  ).length;

  const inProgressOrders = orders.filter(
    (order) =>
      order.orderStatus === "In Progress"
  ).length;

  const pendingPayment = orders.reduce(
    (total, order) =>
      total +
      Number(order.remainingAmount || 0),
    0
  );

  const statsCards = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: "lucide:clipboard-list",
      iconClass:
        "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: "lucide:clock-3",
      iconClass:
        "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
    },
    {
      label: "In Progress",
      value: inProgressOrders,
      icon: "lucide:scissors",
      iconClass:
        "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
    },
    {
      label: "Pending Payment",
      value: `Rs. ${pendingPayment.toLocaleString()}`,
      icon: "lucide:wallet-cards",
      iconClass:
        "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
    },
  ];

  const openDeleteModal = (order: OrderType) => {
    setSelectedOrder(order);
    setShowDeleteModal(true);
  };

  async function getOrdersListing() {
    const response = await get_all_orders_list();

    console.log(
      response,
      "Orders API response......."
    );

    if (
      response?.status === 200 ||
      response?.status === 201
    ) {
      setOrders(response?.orders || []);
    } else {
      enqueueSnackbar(
        response?.message ||
        "Cannot get the list of orders",
        {
          variant: "error",
        }
      );
    }

    setLoading(false);
  }

  const handleConfirmDelete = async () => {
    if (!selectedOrder?._id) return;

    setIsBtnLoading(true);

    const response = await delete_order_by_id(
      selectedOrder._id
    );

    if (response?.status === 200) {
      setOrders((previousOrders) =>
        previousOrders.filter(
          (order) =>
            order._id !== selectedOrder._id
        )
      );

      enqueueSnackbar(
        response?.message ||
        "Order deleted successfully",
        {
          variant: "success",
        }
      );

      setIsBtnLoading(false);
      setShowDeleteModal(false);
      setSelectedOrder(null);
    } else {
      setIsBtnLoading(false);

      enqueueSnackbar(
        response?.message ||
        "Cannot delete order",
        {
          variant: "error",
        }
      );
    }
  };

  useEffect(() => {
    getOrdersListing();
  }, []);

  if (loading) {
    return (
      <div className="h-[400px]">
        <CustomLoader />
      </div>
    );
  }

  return (
    <>
      <div className="portal-container">
        <div className="flex flex-col">
          {/* Header */}
          <div className="order-2 mb-5 flex flex-col gap-4 lg:order-1 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <h1 className="portal-page-title">
                All Orders
              </h1>

              <p className="portal-page-description">
                Track and manage orders, payments, progress, and upcoming delivery deadlines.
              </p>
            </div>

            <div className="ml-auto flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap lg:w-auto lg:flex-nowrap">
              <div className="portal-input-wrap w-full sm:min-w-[260px] lg:min-w-[360px]">
                <Icon
                  icon="lucide:search"
                  className="portal-input-icon"
                />

                <input
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search customer, phone or order..."
                  className="portal-input-with-icon"
                />
              </div>

              {/* <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as
                      | "all"
                      | OrderStatus
                  )
                }
                className="portal-input w-full sm:w-[180px]"
              >
                {orderStatuses.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status === "all"
                      ? "All Statuses"
                      : status}
                  </option>
                ))}
              </select>

              <select
                value={paymentFilter}
                onChange={(e) =>
                  setPaymentFilter(
                    e.target.value as
                      | "all"
                      | PaymentStatus
                  )
                }
                className="portal-input w-full sm:w-[180px]"
              >
                {paymentStatuses.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {status === "all"
                        ? "All Payments"
                        : status}
                    </option>
                  )
                )}
              </select> */}

              <button
                type="button"
                onClick={() =>
                  navigate("/add-order")
                }
                className="portal-btn portal-btn-primary w-full sm:min-w-[145px] sm:w-auto"
              >
                <Icon
                  icon="lucide:plus"
                  className="h-5 w-5"
                />

                Add Order
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="order-1 mb-4 grid grid-cols-2 gap-2 sm:gap-3 lg:order-2 lg:grid-cols-4">
            {statsCards.map(
              (card, index) => (
                <div
                  key={card.label}
                  className={`portal-card flex items-center gap-2 p-3 sm:gap-4 sm:p-5 ${false
                    ? "hidden lg:flex"
                    : ""
                    }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${card.iconClass}`}
                  >
                    <Icon
                      icon={card.icon}
                      className="h-5 w-5 sm:h-6 sm:w-6"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-[18px] font-bold leading-none text-slate-950 dark:text-white sm:text-[26px]">
                      {card.value}
                    </h3>

                    <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-[13px]">
                      {card.label}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="portal-table-wrap hidden lg:block">
          <table className="portal-table min-w-[1180px]">
            <thead className="portal-table-head">
              <tr>
                <th className="portal-table-th">
                  Customer
                </th>

                <th className="portal-table-th">
                  Suits
                </th>

                <th className="portal-table-th">
                  Deadline
                </th>

                <th className="portal-table-th">
                  Order Status
                </th>

                <th className="portal-table-th">
                  Payment
                </th>

                <th className="portal-table-th">
                  Total
                </th>

                <th className="portal-table-th">
                  Remaining
                </th>

                <th className="portal-table-th text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12"
                  >
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <Icon
                          icon="lucide:search-x"
                          className="h-7 w-7"
                        />
                      </div>

                      <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                        No orders found
                      </h3>

                      <p className="mt-1 max-w-[360px] text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                        We could not find any order
                        matching your search or filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map(
                  (order, index) => {
                    const customer =
                      getCustomer(order);

                    const overdue =
                      isOrderOverdue(order);

                    return (
                      <tr
                        key={order._id}
                        className="portal-table-tr"
                      >
                        <td className="portal-table-td">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${avatarColors[
                                index %
                                avatarColors.length
                              ]
                                }`}
                            >
                              {getInitials(
                                customer.name
                              )}
                            </span>

                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900 dark:text-white">
                                {customer.name ||
                                  "Unknown Customer"}
                              </p>

                              <p className="mt-1 truncate text-[12px] text-slate-500 dark:text-slate-400">
                                {customer.phone ||
                                  "No phone"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="portal-table-td">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {order.suits?.length ||
                              0}
                          </span>

                          <span className="ml-1 text-slate-500">
                            {order.suits?.length === 1
                              ? "suit"
                              : "suits"}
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
                              {moment(
                                order.deadline
                              ).format(
                                "DD MMM YYYY"
                              )}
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
                            className={`inline-flex min-w-[90px] items-center justify-center rounded-full px-3 py-1 text-[12px] font-bold ${getStatusClass(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                        </td>

                        <td className="portal-table-td">
                          <span
                            className={`inline-flex min-w-[70px] items-center justify-center rounded-full px-3 py-1 text-[12px] font-bold ${getPaymentClass(
                              order.paymentStatus
                            )}`}
                          >
                            {order.paymentStatus}
                          </span>
                        </td>

                        <td className="portal-table-td font-semibold text-slate-900 dark:text-white">
                          Rs.{" "}
                          {Number(
                            order.totalAmount
                          ).toLocaleString()}
                        </td>

                        <td className="portal-table-td">
                          <span
                            className={
                              Number(
                                order.remainingAmount
                              ) > 0
                                ? "font-semibold text-red-600 dark:text-red-400"
                                : "font-semibold text-emerald-600 dark:text-emerald-400"
                            }
                          >
                            Rs.{" "}
                            {Number(
                              order.remainingAmount
                            ).toLocaleString()}
                          </span>
                        </td>

                        <td className="portal-table-td">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              title="View order"
                              onClick={() =>
                                navigate(
                                  "/order-detail/" +
                                  order._id,
                                  {
                                    state: order,
                                  }
                                )
                              }
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-blue-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
                              aria-label="View order"
                            >
                              <Icon
                                icon="lucide:eye"
                                className="h-4 w-4"
                              />
                            </button>

                            <button
                              type="button"
                              title="Edit ordee"
                              onClick={() =>
                                navigate(
                                  "/edit-order/" +
                                  order._id,
                                  {
                                    state: order,
                                  }
                                )
                              }
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-primary-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-primary-400 dark:hover:bg-slate-700"
                              aria-label="Edit order"
                            >
                              <Icon
                                icon="lucide:pencil"
                                className="h-4 w-4"
                              />
                            </button>

                            {(order.orderStatus !== "Delivered" || order.remainingAmount !== 0) && <button
                              type="button"
                              onClick={() => {
                                setSelectedOrder(order);
                                setStatusModal(true);
                              }}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-amber-600 transition-colors hover:bg-amber-50 dark:bg-slate-800 dark:text-amber-400 dark:hover:bg-amber-500/10"
                              aria-label="Update order status"
                              title="Update status"
                            >
                              <Icon
                                icon="lucide:circle-check-big"
                                className="h-4 w-4"
                              />
                            </button>}
                            <button
                              type="button"
                              title="Delete order"
                              onClick={() =>
                                openDeleteModal(order)
                              }
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-red-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-slate-700"
                              aria-label="Delete order"
                            >
                              <Icon
                                icon="lucide:trash-2"
                                className="h-4 w-4"
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )
              )}
            </tbody>
          </table>

          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Showing{" "}
              {filteredOrders.length > 0 ? 1 : 0}{" "}
              to {filteredOrders.length} of{" "}
              {totalOrders} orders
            </p>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-3 lg:hidden">
          {filteredOrders.length === 0 ? (
            <div className="portal-card flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <Icon
                  icon="lucide:search-x"
                  className="h-7 w-7"
                />
              </div>

              <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                No orders found
              </h3>

              <p className="mt-1 max-w-[320px] text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                Try changing your search or filters,
                or add a new order.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/add-order")
                }
                className="portal-btn portal-btn-primary mt-4"
              >
                <Icon
                  icon="lucide:plus"
                  className="h-5 w-5"
                />

                Add Order
              </button>
            </div>
          ) : (
            filteredOrders.map(
              (order, index) => {
                const customer =
                  getCustomer(order);

                const overdue =
                  isOrderOverdue(order);

                return (
                  <div
                    key={order._id}
                    className="portal-card"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${avatarColors[
                            index %
                            avatarColors.length
                          ]
                            }`}
                        >
                          {getInitials(
                            customer.name
                          )}
                        </span>

                        <div className="min-w-0">
                          <h3 className="truncate text-[14px] font-bold text-slate-950 dark:text-white">
                            {customer.name ||
                              "Unknown Customer"}
                          </h3>

                          <p className="mt-1 truncate text-[12px] text-slate-500 dark:text-slate-400">
                            {customer.phone ||
                              "No phone"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center justify-center rounded-full px-3 py-1 text-[11px] font-bold ${getStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <MobileInfo
                        label="Suits"
                        value={`${order.suits?.length || 0}`}
                        icon="lucide:scissors"
                      />

                      <MobileInfo
                        label="Deadline"
                        value={moment(
                          order.deadline
                        ).format(
                          "DD MMM YYYY"
                        )}
                        icon="lucide:calendar-days"
                        danger={overdue}
                      />

                      <MobileInfo
                        label="Total"
                        value={`Rs. ${Number(
                          order.totalAmount
                        ).toLocaleString()}`}
                        icon="lucide:receipt-text"
                      />

                      <MobileInfo
                        label="Remaining"
                        value={`Rs. ${Number(
                          order.remainingAmount
                        ).toLocaleString()}`}
                        icon="lucide:wallet-minimal"
                        danger={
                          Number(
                            order.remainingAmount
                          ) > 0
                        }
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${getPaymentClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="View order"
                          onClick={() =>
                            navigate(
                              "/order-detail/" +
                              order._id,
                              {
                                state: order,
                              }
                            )
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-blue-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
                          aria-label="View order"
                        >
                          <Icon
                            icon="lucide:eye"
                            className="h-4 w-4"
                          />
                        </button>

                        <button
                          type="button"
                          title="Edit order"
                          onClick={() =>
                            navigate(
                              "/edit-order/" +
                              order._id,
                              {
                                state: order,
                              }
                            )
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-primary-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-primary-400 dark:hover:bg-slate-700"
                          aria-label="Edit order"
                        >
                          <Icon
                            icon="lucide:pencil"
                            className="h-4 w-4"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(order);
                            setStatusModal(true);
                          }}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-amber-600 transition-colors hover:bg-amber-50 dark:bg-slate-800 dark:text-amber-400 dark:hover:bg-amber-500/10"
                          aria-label="Update order status"
                          title="Update status"
                        >
                          <Icon
                            icon="lucide:circle-check-big"
                            className="h-4 w-4"
                          />
                        </button>

                        <button
                          type="button"
                          title="Delete order"
                          onClick={() =>
                            openDeleteModal(order)
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-red-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-slate-700"
                          aria-label="Delete order"
                        >
                          <Icon
                            icon="lucide:trash-2"
                            className="h-4 w-4"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }
            )
          )}

          <p className="px-1 text-[13px] text-slate-500 dark:text-slate-400">
            Showing{" "}
            {filteredOrders.length > 0 ? 1 : 0}{" "}
            to {filteredOrders.length} of{" "}
            {totalOrders} orders
          </p>
        </div>
      </div>

      <CustomModal
        title="Update Order Status"
        isOpen={statusModal}
        classname="max-w-[600px]"
        onClose={() => setStatusModal(false)}
      >
        <UpdateOrderStatus
          selectedOrder={selectedOrder}
          onClose={() => setStatusModal(false)}
          onUpdated={(updatedOrder) => {
            setOrders((prev) => {
              return prev.map((ord) => {
                return ord._id === updatedOrder?._id ? { ...updatedOrder } : { ...ord }
              })
            })
            console.log("Updated order:", updatedOrder);
          }}
        />
      </CustomModal>

      <ConfirmationModal
        isOpen={showDeleteModal}
        isLoading={isBtnLoading}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedOrder(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Order"
        message={`Are you sure you want to delete the order of ${getCustomer(selectedOrder).name ||
          "this customer"
          }? This action cannot be undone.`}
        confirmText="Delete Order"
        cancelText="Cancel"
        type="danger"
        icon="lucide:trash-2"
      />
    </>
  );
}

interface MobileInfoProps {
  label: string;
  value: string;
  icon: string;
  danger?: boolean;
}

function MobileInfo({
  label,
  value,
  icon,
  danger = false,
}: MobileInfoProps) {
  return (
    <div className="rounded-[10px] bg-slate-50 px-3 py-2.5 dark:bg-slate-950/70">
      <div className="flex items-center gap-2">
        <Icon
          icon={icon}
          className={`h-4 w-4 shrink-0 ${danger
            ? "text-red-500"
            : "text-slate-400"
            }`}
        />

        <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>

      <p
        className={`mt-1 truncate text-[13px] font-bold ${danger
          ? "text-red-600 dark:text-red-400"
          : "text-slate-900 dark:text-white"
          }`}
      >
        {value}
      </p>
    </div>
  );
}
