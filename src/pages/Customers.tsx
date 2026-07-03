import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";

const customers = [
    {
        id: 1,
        name: "Ali Raza",
        phone: "+92 300 1234567",
        email: "ali.raza@email.com",
        address: "Sahiwal, Punjab",
        lastUpdated: "May 31, 2024",
        notify: true,
    },
    {
        id: 2,
        name: "Usman Khan",
        phone: "+92 301 7654321",
        email: "usman.khan@email.com",
        address: "Lahore, Punjab",
        lastUpdated: "May 30, 2024",
        notify: true,
    },
    {
        id: 3,
        name: "Faisal Mehmood",
        phone: "+92 302 1122334",
        email: "faisal@gmail.com",
        address: "Multan, Punjab",
        lastUpdated: "May 29, 2024",
        notify: false,
    },
    {
        id: 4,
        name: "Noman Ahmed",
        phone: "+92 303 5566778",
        email: "",
        address: "Faisalabad, Punjab",
        lastUpdated: "May 28, 2024",
        notify: true,
    },
    {
        id: 5,
        name: "Bilal Hussain",
        phone: "+92 304 9988776",
        email: "bilal.hussain@email.com",
        address: "Rawalpindi, Punjab",
        lastUpdated: "May 27, 2024",
        notify: true,
    },
    {
        id: 6,
        name: "Shehzad Raza",
        phone: "+92 305 6677889",
        email: "",
        address: "Bahawalpur, Punjab",
        lastUpdated: "May 26, 2024",
        notify: false,
    },
    {
        id: 7,
        name: "Muhammad Asif",
        phone: "+92 306 3344556",
        email: "asif@gmail.com",
        address: "Gujranwala, Punjab",
        lastUpdated: "May 25, 2024",
        notify: true,
    },
];

const avatarColors = [
    "bg-primary-100 text-primary-700",
    "bg-green-100 text-green-700",
    "bg-pink-100 text-pink-700",
    "bg-blue-100 text-blue-700",
    "bg-orange-100 text-orange-700",
    "bg-violet-100 text-violet-700",
    "bg-cyan-100 text-cyan-700",
];

function getInitials(name: string) {
    return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export default function CustomersPage() {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [notify, setNotify] = useState("all");

    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                customer.name.toLowerCase().includes(searchValue) ||
                customer.phone.toLowerCase().includes(searchValue) ||
                customer.email.toLowerCase().includes(searchValue);

            const matchesNotify =
                notify === "all" ||
                (notify === "on" && customer.notify) ||
                (notify === "off" && !customer.notify);

            return matchesSearch && matchesNotify;
        });
    }, [search, notify]);

    const totalCustomers = customers.length;
    const activeCustomers = customers.filter((customer) => customer.notify).length;
    const notificationsOff = customers.filter((customer) => !customer.notify).length;

    const statsCards = [
        {
            label: "Total Customers",
            value: totalCustomers,
            icon: "lucide:users",
            iconClass:
                "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300",
        },
        {
            label: "Notify Enabled",
            value: activeCustomers,
            icon: "lucide:user-check",
            iconClass:
                "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300",
        },
        {
            label: "Notify Disabled",
            value: notificationsOff,
            icon: "lucide:bell-off",
            iconClass:
                "bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300",
        },
        {
            label: "Added This Month",
            value: 12,
            icon: "lucide:user-plus",
            iconClass:
                "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
        },
    ];

    return (
        <div className="portal-container">
            <div className=" flex flex-col">
                <div className="mb-5 order-2 lg:order-1 flex flex-wrap flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                        <h1 className="portal-page-title text-nowrap">All Customers</h1>
                    </div>

                    <div className="flex w-full ms-auto flex-col gap-3 sm:flex-row lg:w-auto">
                        <div className="portal-input-wrap w-full sm:min-w-[280px] lg:min-w-[420px]">
                            <Icon icon="lucide:search" className="portal-input-icon" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by name, phone or email..."
                                className="portal-input-with-icon"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={()=>{
                                navigate("/add-customer");
                            }}
                            className="portal-btn portal-btn-primary w-full sm:w-auto sm:min-w-[160px]"
                        >
                            <Icon icon="lucide:plus" className="h-5 w-5" />
                            Add Customer
                        </button>
                    </div>
                </div>
                {/* Stats Cards */}
                <div className="mb-4 order-1 lg:order-2 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                    {statsCards.map((card) => (
                        <div
                            key={card.label}
                            className="portal-card flex items-center gap-2 p-3 sm:gap-4 sm:p-5"
                        >
                            <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${card.iconClass}`}
                            >
                                <Icon icon={card.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>

                            <div className="min-w-0">
                                <h3 className="text-[20px] font-bold leading-none text-slate-950 dark:text-white sm:text-[28px]">
                                    {card.value}
                                </h3>

                                <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-[13px]">
                                    {card.label}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>



            {/* Table */}
            {/* Desktop Table */}
            <div className="portal-table-wrap hidden lg:block">
                <table className="portal-table min-w-[1100px]">
                    <thead className="portal-table-head">
                        <tr>
                            <th className="portal-table-th">#</th>
                            <th className="portal-table-th">Customer Name</th>
                            <th className="portal-table-th">Phone</th>
                            <th className="portal-table-th">Email</th>
                            <th className="portal-table-th">Address</th>
                            <th className="portal-table-th">Last Updated</th>
                            <th className="portal-table-th">Notify</th>
                            <th className="portal-table-th text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredCustomers.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="px-4 py-12">
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                            <Icon icon="lucide:search-x" className="h-7 w-7" />
                                        </div>

                                        <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                                            No customers found
                                        </h3>

                                        <p className="mt-1 max-w-[360px] text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                                            We could not find any customer matching your search. Try a different name, phone number, or email.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredCustomers.map((customer, index) => (
                                <tr key={customer.id} className="portal-table-tr">
                                    <td className="portal-table-td">{customer.id}</td>

                                    <td className="portal-table-td">
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${avatarColors[index % avatarColors.length]
                                                    }`}
                                            >
                                                {getInitials(customer.name)}
                                            </span>

                                            <span className="font-semibold text-slate-900 dark:text-white">
                                                {customer.name}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="portal-table-td">{customer.phone}</td>
                                    <td className="portal-table-td">{customer.email || "-"}</td>
                                    <td className="portal-table-td">{customer.address}</td>
                                    <td className="portal-table-td">{customer.lastUpdated}</td>

                                    <td className="portal-table-td">
                                        <span
                                            className={`inline-flex min-w-[48px] items-center justify-center rounded-full px-3 py-1 text-[12px] font-bold ${customer.notify
                                                ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                                                : "bg-red-50 text-red-600 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900"
                                                }`}
                                        >
                                            {customer.notify ? "ON" : "OFF"}
                                        </span>
                                    </td>

                                    <td className="portal-table-td">
                                        <div className="flex justify-end gap-2">
                                            <button className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-slate-50 text-blue-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700">
                                                <Icon icon="lucide:eye" className="h-4 w-4" />
                                            </button>

                                            <button className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-slate-50 text-primary-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-primary-400 dark:hover:bg-slate-700">
                                                <Icon icon="lucide:pencil" className="h-4 w-4" />
                                            </button>

                                            <button className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-slate-50 text-red-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-slate-700">
                                                <Icon icon="lucide:trash-2" className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[13px] text-slate-500 dark:text-slate-400">
                        Showing {filteredCustomers.length > 0 ? 1 : 0} to {filteredCustomers.length} of {totalCustomers} customers
                    </p>

                    {filteredCustomers.length !== 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            {["lucide:chevrons-left", "lucide:chevron-left"].map((icon) => (
                                <button
                                    key={icon}
                                    className="inline-flex h-9 min-w-9 items-center justify-center rounded-[8px] border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-600 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <Icon icon={icon} className="h-4 w-4" />
                                </button>
                            ))}

                            <button className="inline-flex h-9 min-w-9 items-center justify-center rounded-[8px] border border-primary-700 bg-primary-700 px-3 text-[13px] font-semibold text-white">
                                1
                            </button>

                            {["2", "3", "...", "22"].map((page) => (
                                <button
                                    key={page}
                                    className="inline-flex h-9 min-w-9 items-center justify-center rounded-[8px] border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-600 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    {page}
                                </button>
                            ))}

                            {["lucide:chevron-right", "lucide:chevrons-right"].map((icon) => (
                                <button
                                    key={icon}
                                    className="inline-flex h-9 min-w-9 items-center justify-center rounded-[8px] border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-600 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <Icon icon={icon} className="h-4 w-4" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 lg:hidden">
                {filteredCustomers.length === 0 ? (
                    <div className="portal-card flex flex-col items-center justify-center py-10 text-center">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            <Icon icon="lucide:search-x" className="h-7 w-7" />
                        </div>

                        <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                            No customers found
                        </h3>

                        <p className="mt-1 max-w-[320px] text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                            Try changing your search keyword or add a new customer.
                        </p>

                        <button type="button" className="portal-btn portal-btn-primary mt-4">
                            <Icon icon="lucide:plus" className="h-5 w-5" />
                            Add Customer
                        </button>
                    </div>
                ) : (
                    filteredCustomers.map((customer, index) => (
                        <div key={customer.id} className="portal-card">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${avatarColors[index % avatarColors.length]
                                            }`}
                                    >
                                        {getInitials(customer.name)}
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
                                    className={`inline-flex shrink-0 items-center justify-center rounded-full px-3 py-1 text-[11px] font-bold ${customer.notify
                                        ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                                        : "bg-red-50 text-red-600 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900"
                                        }`}
                                >
                                    {customer.notify ? "ON" : "OFF"}
                                </span>
                            </div>

                            <div className="mt-4 grid gap-3 text-[13px] text-slate-600 dark:text-slate-300">
                                <div className="flex items-start gap-2">
                                    <Icon icon="lucide:mail" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                    <span className="min-w-0 break-all">{customer.email || "-"}</span>
                                </div>

                                <div className="flex items-start gap-2">
                                    <Icon icon="lucide:map-pin" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                    <span>{customer.address}</span>
                                </div>

                                <div className="flex items-start gap-2">
                                    <Icon icon="lucide:calendar-days" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                    <span>{customer.lastUpdated}</span>
                                </div>
                            </div>

                            <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                <button className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-blue-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700">
                                    <Icon icon="lucide:eye" className="h-4 w-4" />
                                </button>

                                <button className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-primary-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-primary-400 dark:hover:bg-slate-700">
                                    <Icon icon="lucide:pencil" className="h-4 w-4" />
                                </button>

                                <button className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-red-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-slate-700">
                                    <Icon icon="lucide:trash-2" className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}

                {filteredCustomers.length === 0 && (
                    <p className="px-1 text-[13px] text-slate-500 dark:text-slate-400">
                        Showing {filteredCustomers.length > 0 ? 1 : 0} to {filteredCustomers.length} of {totalCustomers} customers
                    </p>
                )}
            </div>
        </div>
    );
}