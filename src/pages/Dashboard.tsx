import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { get_dashboard_stats } from "../DAL/dashboard";
import { CustomLoader } from "../components/CustomLoader";

interface DashboardCustomer {
    _id?: string;
    name: string;
    phone: string;
}

interface DashboardRecentOrder {
    _id: string;
    customerId: DashboardCustomer | string | null;
    orderStatus: string;
    paymentStatus?: string;
    totalAmount: number;
    advancePaid: number;
    remainingAmount: number;
    deadline: string;
}

interface DashboardStats {
    totalCustomers: number;
    recentOrders: DashboardRecentOrder[];
    orders: {
        totalOrders: number;
        pendingOrders: number;
        inProgressOrders: number;
        completedOrders: number;
        deliveredOrders: number;
    };
    payment: {
        totalPending: number;
        totalEarned: number;
        earnedthismonth: number;
    };
    deadlines: {
        overdue: number;
        today: number;
        tomorrow: number;
        upcoming: number;
    },
}

const initialDashboardStats: DashboardStats = {
    totalCustomers: 0,
    recentOrders: [],
    orders: {
        totalOrders: 0,
        pendingOrders: 0,
        inProgressOrders: 0,
        completedOrders: 0,
        deliveredOrders: 0,
    },
    payment: {
        totalPending: 0,
        totalEarned: 0,
        earnedthismonth: 0,
    },
    deadlines: {
        overdue: 0,
        today: 0,
        tomorrow: 0,
        upcoming: 0,
    },
};

const avatarColors = [
    "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
    "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300",
    "bg-pink-100 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300",
    "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
    "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
    "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
    "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300",
];

function getInitials(name: string) {
    return String(name || "Customer")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function getAvatarColor(value: string) {
    const hash = String(value || "")
        .split("")
        .reduce((total, character) => {
            return total + character.charCodeAt(0);
        }, 0);

    return avatarColors[hash % avatarColors.length];
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
}

function formatDate(value?: string) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return new Intl.DateTimeFormat("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

function getCustomerDetail(
    customerId: DashboardRecentOrder["customerId"]
): DashboardCustomer {
    if (
        customerId &&
        typeof customerId === "object"
    ) {
        return {
            _id: customerId._id,
            name: customerId.name || "Unknown Customer",
            phone: customerId.phone || "-",
        };
    }

    return {
        name: "Unknown Customer",
        phone: "-",
    };
}

function getOrderStatusClass(status: string) {
    switch (status?.toLowerCase()) {
        case "pending":
            return "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300";

        case "in progress":
            return "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300";

        case "completed":
            return "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300";

        case "delivered":
            return "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300";

        case "cancelled":
            return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300";

        default:
            return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
}

function getPaymentStatusClass(status?: string) {
    switch (status?.toLowerCase()) {
        case "paid":
            return "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300";

        case "partial":
            return "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300";

        case "unpaid":
        case "pending":
            return "bg-red-50 text-red-600 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900";

        default:
            return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
}

export default function DashboardPage() {
    const navigate = useNavigate();

    const [dashboardStats, setDashboardStats] =
        useState<DashboardStats>(initialDashboardStats);

    const [loading, setLoading] = useState(true);

    const statsCards = useMemo(
        () => [
            {
                label: "Total Customers",
                value: dashboardStats?.totalCustomers || 0,
                icon: "lucide:users",
                iconClass:
                    "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
                onClick: () => navigate("/customers"),
            },
            {
                label: "Total Orders",
                value: dashboardStats?.orders?.totalOrders || 0,
                icon: "lucide:clipboard-list",
                iconClass:
                    "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
                onClick: () => navigate("/orders"),
            },

            {
                label: "Overdue Orders",
                value: dashboardStats?.deadlines?.overdue || 0,
                icon: "lucide:clock-3",
                iconClass:
                    "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300",
                onClick: () => navigate("/orders"),
            },
            {
                label: "Pending Payments",
                value: formatCurrency(dashboardStats?.payment?.totalPending || 0),
                icon: "lucide:wallet-cards",
                iconClass:
                    "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
                onClick: () => navigate("/orders"),
                isCurrency: true,
            },
        ],
        [dashboardStats, navigate]
    );

    const orderOverview = [
        {
            label: "Pending",
            value: dashboardStats?.orders?.pendingOrders || 0,
            icon: "lucide:clock-3",
            iconClass:
                "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
            progressClass: "bg-orange-500",
        },
        {
            label: "In Progress",
            value: dashboardStats?.orders?.inProgressOrders || 0,
            icon: "lucide:scissors",
            iconClass:
                "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
            progressClass: "bg-blue-500",
        },
        {
            label: "Completed",
            value: dashboardStats?.orders?.completedOrders || 0,
            icon: "lucide:circle-check-big",
            iconClass:
                "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
            progressClass: "bg-violet-500",
        },
        {
            label: "Delivered",
            value: dashboardStats?.orders?.deliveredOrders,
            icon: "lucide:package-check",
            iconClass:
                "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300",
            progressClass: "bg-green-500",
        },
    ];

    const deadlineCards = [
        {
            label: "Overdue Orders",
            value: dashboardStats?.deadlines?.overdue || 0,
            description:
                (dashboardStats?.deadlines?.overdue ?? 0) === 1
                    ? "1 order has passed its deadline."
                    : `${dashboardStats?.deadlines?.overdue ?? 0} orders have passed their deadlines.`,
            icon: "lucide:triangle-alert",
            iconClass:
                "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300",
        },
        {
            label: "Due Today",
            value: dashboardStats?.deadlines?.today ?? 0,
            description:
                (dashboardStats?.deadlines?.today ?? 0) === 1
                    ? "1 order is scheduled for completion today."
                    : `${dashboardStats?.deadlines?.today ?? 0} orders are scheduled for completion today.`,
            icon: "lucide:calendar-clock",
            iconClass:
                "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
        },
        {
            label: "Due Tomorrow",
            value: dashboardStats?.deadlines?.tomorrow ?? 0,
            description:
                (dashboardStats?.deadlines?.tomorrow ?? 0) === 1
                    ? "1 order is scheduled for completion tomorrow."
                    : `${dashboardStats?.deadlines?.tomorrow ?? 0} orders are scheduled for completion tomorrow.`,
            icon: "lucide:calendar-check-2",
            iconClass:
                "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
        },
        {
            label: "Upcoming Deadlines",
            value: dashboardStats?.deadlines?.upcoming ?? 0,
            description:
                (dashboardStats?.deadlines?.upcoming ?? 0) === 1
                    ? "1 order is due within the next 7 days."
                    : `${dashboardStats?.deadlines?.upcoming ?? 0} orders are due within the next 7 days.`,
            icon: "lucide:calendar-days",
            iconClass:
                "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
        },
    ];

    async function getDashboardStats() {
        setLoading(true);

        const response = await get_dashboard_stats();

        if (response?.status === 200) {
            const responseData = response?.data;
            console.log(responseData);

            setDashboardStats(responseData);

            // {
            //     totalCustomers:
            //         Number(responseData?.totalCustomers) || 0,
            //     totalOrders:
            //         Number(responseData?.totalOrders) || 0,
            //     pendingOrders:
            //         Number(responseData?.pendingOrders) || 0,
            //     inProgressOrders:
            //         Number(responseData?.inProgressOrders) || 0,
            //     completedOrders:
            //         Number(responseData?.completedOrders) || 0,
            //     deliveredOrders:
            //         Number(responseData?.deliveredOrders) || 0,
            //     totalPendingPayment:
            //         Number(responseData?.totalPendingPayment) || 0,
            //     todayDeadlines:
            //         Number(responseData?.todayDeadlines) || 0,
            //     upcomingDeadlines:
            //         Number(responseData?.upcomingDeadlines) || 0,
            //     recentOrders: Array.isArray(
            //         responseData?.recentOrders
            //     )
            //         ? responseData.recentOrders
            //         : [],
            // }
            setLoading(false);
        } else {
            setLoading(false);
            enqueueSnackbar(
                response?.message ||
                "Unable to load dashboard details.",
                {
                    variant: "error",
                }
            );
        }
    }

    useEffect(() => {
        getDashboardStats();
    }, []);

    if (loading) {
        return (
            <div className="h-[400px]">
                <CustomLoader />
            </div>
        );
    }

    return (
        <div className="portal-container">
            {/* Page Header */}
            <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <h1 className="portal-page-title">
                        Dashboard
                    </h1>

                    <p className="portal-page-description">
                        Monitor customers, orders, payments, and
                        upcoming delivery deadlines.
                    </p>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
                    <button
                        type="button"
                        onClick={() => navigate("/add-customer")}
                        className="portal-btn portal-btn-secondary w-full sm:w-auto"
                    >
                        <Icon
                            icon="lucide:user-plus"
                            className="h-5 w-5"
                        />
                        Add Customer
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/add-order")}
                        className="portal-btn portal-btn-primary w-full sm:w-auto"
                    >
                        <Icon
                            icon="lucide:plus"
                            className="h-5 w-5"
                        />
                        New Order
                    </button>
                </div>
            </div>

            {/* Main Stats */}
            <div className="mb-4 grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
                {statsCards.map((card) => (
                    <button
                        key={card.label}
                        type="button"
                        onClick={card.onClick}
                        className="portal-card group flex min-w-0 cursor-pointer items-center gap-2 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md dark:hover:border-primary-900 sm:gap-4 sm:p-5"
                    >
                        <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${card.iconClass}`}
                        >
                            <Icon
                                icon={card.icon}
                                className="h-5 w-5 sm:h-6 sm:w-6"
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h3
                                className={`truncate font-bold leading-none text-slate-950 dark:text-white ${card.isCurrency
                                    ? "text-[15px] sm:text-[20px]"
                                    : "text-[20px] sm:text-[28px]"
                                    }`}
                            >
                                {card.value}
                            </h3>

                            <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-[13px]">
                                {card.label}
                            </p>
                        </div>

                        <Icon
                            icon="lucide:arrow-up-right"
                            className="hidden h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-primary-600 dark:text-slate-600 dark:group-hover:text-primary-400 sm:block"
                        />
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)]">
                <div className="min-w-0 space-y-4">
                    {/* Order Overview */}
                    <div className="portal-card">
                        <div className="portal-card-header">
                            <div>
                                <h2 className="portal-card-title">
                                    Order Overview
                                </h2>

                                <p className="portal-card-description">
                                    Current order distribution by status.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate("/orders")}
                                className="portal-link inline-flex shrink-0 items-center gap-1"
                            >
                                View Orders
                                <Icon
                                    icon="lucide:arrow-right"
                                    className="h-4 w-4"
                                />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                            {orderOverview.map((item) => {
                                const percentage =
                                    dashboardStats?.orders?.totalOrders > 0
                                        ? Math.min(
                                            100,
                                            Math.round(
                                                (item.value /
                                                    dashboardStats?.orders?.totalOrders) *
                                                100
                                            )
                                        )
                                        : 0;

                                return (
                                    <div
                                        key={item.label}
                                        className="rounded-[12px] border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950 sm:p-4"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div
                                                className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${item.iconClass}`}
                                            >
                                                <Icon
                                                    icon={item.icon}
                                                    className="h-5 w-5"
                                                />
                                            </div>

                                            <span className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
                                                {percentage}%
                                            </span>
                                        </div>

                                        <h3 className="mt-4 text-[22px] font-bold leading-none text-slate-950 dark:text-white sm:text-[26px]">
                                            {item.value}
                                        </h3>

                                        <p className="mt-1 text-[12px] font-medium text-slate-500 dark:text-slate-400 sm:text-[13px]">
                                            {item.label}
                                        </p>

                                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                            <div
                                                className={`h-full rounded-full ${item.progressClass}`}
                                                style={{
                                                    width: `${percentage}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Recent Orders */}
                    <div className="portal-card p-0">
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-700 sm:px-5">
                            <div>
                                <h2 className="portal-card-title">
                                    Recent Orders
                                </h2>

                                <p className="portal-card-description">
                                    Latest tailoring orders and payment
                                    details.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate("/orders")}
                                className="portal-link inline-flex shrink-0 items-center gap-1"
                            >
                                View All
                                <Icon
                                    icon="lucide:arrow-right"
                                    className="h-4 w-4"
                                />
                            </button>
                        </div>

                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="portal-table min-w-[900px]">
                                <thead className="portal-table-head">
                                    <tr>
                                        <th className="portal-table-th">
                                            Customer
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
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {dashboardStats.recentOrders.length ===
                                        0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-4 py-12"
                                            >
                                                <div className="flex flex-col items-center justify-center text-center">
                                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                                        <Icon
                                                            icon="lucide:clipboard-x"
                                                            className="h-7 w-7"
                                                        />
                                                    </div>

                                                    <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                                                        No recent orders
                                                    </h3>

                                                    <p className="mt-1 max-w-[360px] text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                                                        New orders will appear here
                                                        after they are created.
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
                                                        Create Order
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        dashboardStats.recentOrders.map(
                                            (order) => {
                                                const customer =
                                                    getCustomerDetail(
                                                        order.customerId
                                                    );

                                                const paymentStatus =
                                                    order.paymentStatus ||
                                                    (Number(
                                                        order.remainingAmount
                                                    ) <= 0
                                                        ? "Paid"
                                                        : Number(
                                                            order.advancePaid
                                                        ) > 0
                                                            ? "Partial"
                                                            : "Unpaid");

                                                return (
                                                    <tr
                                                        key={order._id}
                                                        className="portal-table-tr"
                                                    >
                                                        <td className="portal-table-td">
                                                            <div className="flex items-center gap-3">
                                                                <span
                                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${getAvatarColor(
                                                                        customer._id ||
                                                                        customer.name
                                                                    )}`}
                                                                >
                                                                    {getInitials(
                                                                        customer.name
                                                                    )}
                                                                </span>

                                                                <div className="min-w-0">
                                                                    <p className="truncate font-semibold text-slate-900 dark:text-white">
                                                                        {customer.name}
                                                                    </p>

                                                                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                                        {customer.phone}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="portal-table-td">
                                                            {formatDate(
                                                                order.deadline
                                                            )}
                                                        </td>

                                                        <td className="portal-table-td">
                                                            <span
                                                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${getOrderStatusClass(
                                                                    order.orderStatus
                                                                )}`}
                                                            >
                                                                {order.orderStatus ||
                                                                    "Unknown"}
                                                            </span>
                                                        </td>

                                                        <td className="portal-table-td">
                                                            <span
                                                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${getPaymentStatusClass(
                                                                    paymentStatus
                                                                )}`}
                                                            >
                                                                {paymentStatus}
                                                            </span>
                                                        </td>

                                                        <td className="portal-table-td font-semibold text-slate-900 dark:text-white">
                                                            {formatCurrency(
                                                                order.totalAmount
                                                            )}
                                                        </td>

                                                        <td className="portal-table-td font-semibold text-red-600 dark:text-red-400">
                                                            {formatCurrency(
                                                                order.remainingAmount
                                                            )}
                                                        </td>

                                                        <td className="portal-table-td">
                                                            <div className="flex justify-end">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        navigate(
                                                                            `/order-detail/${order._id}`,
                                                                            {
                                                                                state: order,
                                                                            }
                                                                        )
                                                                    }
                                                                    aria-label="View order"
                                                                    title="View order"
                                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-blue-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
                                                                >
                                                                    <Icon
                                                                        icon="lucide:eye"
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
                        </div>

                        {/* Mobile Recent Orders */}
                        <div className="space-y-3 p-4 lg:hidden">
                            {dashboardStats.recentOrders.length ===
                                0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                        <Icon
                                            icon="lucide:clipboard-x"
                                            className="h-7 w-7"
                                        />
                                    </div>

                                    <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                                        No recent orders
                                    </h3>

                                    <p className="mt-1 max-w-[300px] text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                                        New orders will appear here after
                                        they are created.
                                    </p>
                                </div>
                            ) : (
                                dashboardStats.recentOrders.map(
                                    (order) => {
                                        const customer =
                                            getCustomerDetail(
                                                order.customerId
                                            );

                                        const paymentStatus =
                                            order.paymentStatus ||
                                            (Number(
                                                order.remainingAmount
                                            ) <= 0
                                                ? "Paid"
                                                : Number(
                                                    order.advancePaid
                                                ) > 0
                                                    ? "Partial"
                                                    : "Unpaid");

                                        return (
                                            <button
                                                key={order._id}
                                                type="button"
                                                onClick={() =>
                                                    navigate(
                                                        `/order-detail/${order._id}`,
                                                        {
                                                            state: order,
                                                        }
                                                    )
                                                }
                                                className="w-full rounded-[12px] border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-primary-200 hover:bg-primary-50/40 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-primary-900 dark:hover:bg-primary-950/15"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <span
                                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${getAvatarColor(
                                                                customer._id ||
                                                                customer.name
                                                            )}`}
                                                        >
                                                            {getInitials(
                                                                customer.name
                                                            )}
                                                        </span>

                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-[14px] font-bold text-slate-950 dark:text-white">
                                                                {customer.name}
                                                            </h3>

                                                            <p className="mt-1 truncate text-[12px] text-slate-500 dark:text-slate-400">
                                                                {customer.phone}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span
                                                        className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${getOrderStatusClass(
                                                            order.orderStatus
                                                        )}`}
                                                    >
                                                        {order.orderStatus}
                                                    </span>
                                                </div>

                                                <div className="mt-4 grid grid-cols-2 gap-3">
                                                    <div>
                                                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                            Deadline
                                                        </p>

                                                        <p className="mt-1 text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                                                            {formatDate(
                                                                order.deadline
                                                            )}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                            Payment
                                                        </p>

                                                        <span
                                                            className={`mt-1 inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${getPaymentStatusClass(
                                                                paymentStatus
                                                            )}`}
                                                        >
                                                            {paymentStatus}
                                                        </span>
                                                    </div>

                                                    <div>
                                                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                            Total Amount
                                                        </p>

                                                        <p className="mt-1 text-[13px] font-bold text-slate-950 dark:text-white">
                                                            {formatCurrency(
                                                                order.totalAmount
                                                            )}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                            Remaining
                                                        </p>

                                                        <p className="mt-1 text-[13px] font-bold text-red-600 dark:text-red-400">
                                                            {formatCurrency(
                                                                order.remainingAmount
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    }
                                )
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    {/* Deadlines */}
                    <div className="portal-card">
                        <div className="portal-card-header">
                            <div>
                                <h2 className="portal-card-title">
                                    Delivery Deadlines
                                </h2>

                                <p className="portal-card-description">
                                    Orders requiring timely attention.
                                </p>
                            </div>

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                                <Icon
                                    icon="lucide:calendar-check-2"
                                    className="h-5 w-5"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            {deadlineCards.map((item) => (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => navigate("/orders")}
                                    className="flex w-full items-center gap-3 rounded-[12px] border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-primary-200 hover:bg-primary-50/40 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-primary-900 dark:hover:bg-primary-950/15"
                                >
                                    <div
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${item.iconClass}`}
                                    >
                                        <Icon
                                            icon={item.icon}
                                            className="h-5 w-5"
                                        />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-3">
                                            <h3 className="text-[13px] font-bold text-slate-950 dark:text-white">
                                                {item.label}
                                            </h3>

                                            <span className="text-[18px] font-bold leading-none text-slate-950 dark:text-white">
                                                {item.value}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                                            {item.description}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="portal-card overflow-hidden">
                        <div className="relative overflow-hidden rounded-[12px] bg-primary-950 p-4 text-white sm:p-5">
                            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary-500/20" />

                            <div className="pointer-events-none absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-primary-700/30" />

                            <div className="pointer-events-none absolute right-8 top-20 h-20 w-20 rounded-full bg-white/5" />

                            <div className="relative">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/10 text-primary-200">
                                        <Icon
                                            icon="lucide:wallet-cards"
                                            className="h-5 w-5"
                                        />
                                    </div>

                                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-primary-100">
                                        Payment Summary
                                    </span>
                                </div>

                                {/* Total Earned */}
                                <div className="mt-5">
                                    <p className="text-[12px] font-medium text-primary-200">
                                        Total Earned Amount
                                    </p>

                                    <h3 className="mt-1 break-words text-[25px] font-bold leading-tight sm:text-[28px]">
                                        {formatCurrency(
                                            dashboardStats?.payment?.totalEarned
                                        )}
                                    </h3>
                                </div>

                                {/* Monthly and Pending Amounts */}
                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-[10px] border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-green-400/15 text-green-300">
                                                <Icon
                                                    icon="lucide:trending-up"
                                                    className="h-4 w-4"
                                                />
                                            </div>

                                            <p className="truncate text-[10px] font-medium text-primary-200 sm:text-[11px]">
                                                Earned This Month
                                            </p>
                                        </div>

                                        <p className="mt-3 break-words text-[14px] font-bold leading-tight text-white sm:text-[16px]">
                                            {formatCurrency(
                                                dashboardStats?.payment?.earnedthismonth
                                            )}
                                        </p>
                                    </div>

                                    <div className="rounded-[10px] border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-orange-400/15 text-orange-300">
                                                <Icon
                                                    icon="lucide:clock-3"
                                                    className="h-4 w-4"
                                                />
                                            </div>

                                            <p className="truncate text-[10px] font-medium text-primary-200 sm:text-[11px]">
                                                Pending Payment
                                            </p>
                                        </div>

                                        <p className="mt-3 break-words text-[14px] font-bold leading-tight text-white sm:text-[16px]">
                                            {formatCurrency(
                                                dashboardStats?.payment?.totalPending
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}