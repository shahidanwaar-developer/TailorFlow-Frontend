import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import type { CustomerType } from "../../lib/type";
import { enqueueSnackbar } from "notistack";
import { CustomLoader } from "../../components/CustomLoader";
import { delete_customer_by_id, get_all_customers_list } from "../../DAL/customer";
import moment from "moment";
import ConfirmationModal from "../../components/ConfirmationModal";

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
    const [customers, setCustomers] = useState<CustomerType[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [isNotify, setIsNotify] = useState("all");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isBtnLoading, setIsBtnLoading] = useState(false);
    const [selectedCustomer, setSelectedCustomer] =
        useState<CustomerType | null>(null);

    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                customer.name.toLowerCase().includes(searchValue) ||
                customer.phone.toLowerCase().includes(searchValue) ||
                customer.address.toLowerCase().includes(searchValue) ||
                customer.email.toLowerCase().includes(searchValue);

            const matchesNotify =
                isNotify === "all" ||
                (isNotify === "on" && customer.isNotify) ||
                (isNotify === "off" && !customer.isNotify);

            return matchesSearch && matchesNotify;
        });
    }, [search, isNotify, customers]);

    const totalCustomers = customers.length;
    const activeCustomers = customers.filter((customer) => customer.isNotify).length;
    const notificationsOff = customers.filter((customer) => !customer.isNotify).length;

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
        // {
        //     label: "Added This Month",
        //     value: 12,
        //     icon: "lucide:user-plus",
        //     iconClass:
        //         "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
        // },
    ];

    const openDeleteModal = (customer: CustomerType) => {
        setSelectedCustomer(customer);
        setShowDeleteModal(true);
    };
    async function getCustomersListing() {
        const response = await get_all_customers_list();
        console.log(response, "API response.......");
        if (response.status === 200 || response.status === 201) {
            setCustomers(response?.customers);
        } else {
            enqueueSnackbar("Cannot get the List of Customers", { variant: "error" });
        }
        setLoading(false);
    }

    const handleConfirmDelete = async () => {
        if (!selectedCustomer?._id) return;

        setIsBtnLoading(true);
        const response = await delete_customer_by_id(selectedCustomer._id);

        if (response?.status === 200) {
            setCustomers((previousCustomers) =>
                previousCustomers.filter(
                    (customer) => customer._id !== selectedCustomer._id
                )
            );

            enqueueSnackbar(
                response?.message || "Customer deleted successfully",
                { variant: "success" }
            );
            setIsBtnLoading(false);
            setShowDeleteModal(false);
            setSelectedCustomer(null);
        } else {
            setIsBtnLoading(false);
            enqueueSnackbar(
                response?.message || "Cannot delete customer",
                { variant: "error" }
            );
        }
    };

    useEffect(() => {
        getCustomersListing();
    }, []);

    if (loading) {
        return <div className="h-[400px]">
            <CustomLoader />
        </div>
    }

    return (
        <>
            <div className="portal-container">
                <div className=" flex flex-col">
                    <div className="mb-5 order-2 lg:order-1 flex flex-wrap flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                            <h1 className="portal-page-title">
                                All Customers
                            </h1>

                            <p className="portal-page-description">
                                View and manage customer profiles, contact details and measurements.
                            </p>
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
                                onClick={() => {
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
                    <div className="mb-4 order-1 lg:order-2 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
                        {statsCards.map((card, index) => (
                            <div
                                key={card.label}
                                className={`portal-card flex items-center gap-2 p-3 sm:gap-4 sm:p-5 ${index === 2 ? " hidden lg:flex" : ""}`}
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
                                {/* <th className="portal-table-th">#</th> */}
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
                                    <tr key={customer._id} className="portal-table-tr">
                                        {/* <td className="portal-table-td">{customer._id}</td> */}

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
                                        <td className="portal-table-td">{moment(customer.lastUpdated).format("LLL")}</td>

                                        <td className="portal-table-td">
                                            <span
                                                className={`inline-flex min-w-[48px] items-center justify-center rounded-full px-3 py-1 text-[12px] font-bold ${customer.isNotify
                                                    ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                                                    : "bg-red-50 text-red-600 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900"
                                                    }`}
                                            >
                                                {customer.isNotify ? "ON" : "OFF"}
                                            </span>
                                        </td>

                                        <td className="portal-table-td">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        navigate(
                                                            "/customer-detail/" + customer._id,
                                                            { state: customer }
                                                        );
                                                    }}
                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-blue-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700">
                                                    <Icon icon="lucide:eye" className="h-4 w-4" />
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        navigate(
                                                            "/edit-customer/" + customer._id,
                                                            { state: customer }
                                                        );
                                                    }}
                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-primary-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-primary-400 dark:hover:bg-slate-700">
                                                    <Icon icon="lucide:pencil" className="h-4 w-4" />
                                                </button>

                                                <button
                                                    onClick={() => openDeleteModal(customer)}
                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] bg-slate-50 text-red-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-slate-700">
                                                    <Icon icon="lucide:trash-2" className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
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
                    </div> */}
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
                            <div key={customer._id} className="portal-card">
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
                                        className={`inline-flex shrink-0 items-center justify-center rounded-full px-3 py-1 text-[11px] font-bold ${customer.isNotify
                                            ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                                            : "bg-red-50 text-red-600 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900"
                                            }`}
                                    >
                                        {customer.isNotify ? "ON" : "OFF"}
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
                                        <span>{moment(customer.lastUpdated).format("LLL")}</span>
                                    </div>
                                </div>

                                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                    <button
                                        onClick={() => {
                                            navigate(
                                                "/customer-detail/" + customer._id,
                                                { state: customer }
                                            );
                                        }}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-blue-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700">
                                        <Icon icon="lucide:eye" className="h-4 w-4" />
                                    </button>

                                    <button
                                        onClick={() => {
                                            navigate(
                                                "/edit-customer/" + customer._id,
                                                { state: customer }
                                            );
                                            // edit-customer/:id
                                        }}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-primary-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-primary-400 dark:hover:bg-slate-700">
                                        <Icon icon="lucide:pencil" className="h-4 w-4" />
                                    </button>

                                    <button
                                        onClick={() => openDeleteModal(customer)}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-50 text-red-600 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-slate-700">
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
            <ConfirmationModal
                isOpen={showDeleteModal}
                isLoading={isBtnLoading}
                onClose={() => { setShowDeleteModal(false) }}
                onConfirm={handleConfirmDelete}
                title="Delete Customer"
                message={`Are you sure you want to delete ${selectedCustomer?.name || "this customer"
                    }? This action cannot be undone.`}
                confirmText="Delete Customer"
                cancelText="Cancel"
                type="danger"
                icon="lucide:trash-2"
            />
        </>
    );
}