import { Icon } from "@iconify/react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { CustomerType, MeasurementType } from "../../lib/type";

interface CustomerDetailProps {
    initialCustomer?: Partial<CustomerType>;
}

const measurementFields: {
    name: keyof MeasurementType;
    label: string;
}[] = [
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

const optionFields: {
    name: keyof MeasurementType;
    label: string;
}[] = [
        { name: "reshmi", label: "Reshmi" },
        { name: "colr", label: "Colr" },
        { name: "ban", label: "Ban" },
        { name: "pleat", label: "Pleat" },
    ];

const formatDate = (value?: Date | string) => {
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

const getInitials = (name?: string) => {
    if (!name?.trim()) return "CU";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
};

const displayValue = (
    value: string | number | boolean | null | undefined,
    suffix = ""
) => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    return `${String(value)}${suffix}`;
};

const getWhatsAppNumber = (phone?: string) => {
    const digits = phone?.replace(/\D/g, "") || "";

    if (!digits) return "";

    if (digits.startsWith("0")) {
        return `92${digits.slice(1)}`;
    }

    return digits;
};

export default function CustomerDetail({
    initialCustomer,
}: CustomerDetailProps) {
    const navigate = useNavigate();
    const { id } = useParams();
    const { state } = useLocation();

    const locationCustomer =
        state?.customer && typeof state.customer === "object"
            ? state.customer
            : state;

    const customer = {
        ...initialCustomer,
        ...(locationCustomer || {}),
    } as Partial<CustomerType>;

    const measurements = (customer.measurements ||
        {}) as Partial<MeasurementType>;

    const customerId =
        (customer as CustomerType & { _id?: string })._id || id;

    const whatsappNumber = getWhatsAppNumber(customer.phone);
    const hasQuickContact = Boolean(
        customer.phone || customer.email || whatsappNumber
    );

    if (!customer?.name && !customerId) {
        return (
            <div className="portal-container">
                <div className="flex min-h-[65vh] items-center justify-center px-2">
                    <div className="w-full max-w-xl rounded-[16px] border border-slate-200 bg-white px-5 py-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-8">
                        <h1 className="text-[22px] font-bold text-slate-950 dark:text-white sm:text-[26px]">
                            Customer details not found
                        </h1>

                        <p className="mx-auto mt-3 max-w-md text-[13px] leading-6 text-slate-500 dark:text-slate-400 sm:text-[14px]">
                            Open this page from the customer list or load the customer record
                            from your API when this page is refreshed directly.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/customers")}
                            className="portal-btn portal-btn-primary mt-6 w-full sm:w-auto"
                        >
                            View Customers
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="portal-container pb-6">
            <div className="min-w-0 flex flex-wrap items-center justify-between mb-2">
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
                            Customer Detail
                        </h1>
                        <p className="portal-page-description">
                            View complete customer information, measurements, stitching preferences, and notes.
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => navigate("/edit-customer/" + id, {
                        state: customer
                    })}
                    className="portal-btn portal-btn-primary w-full sm:w-auto"
                >
                    <Icon icon="lucide:pencil" className="h-4 w-4" />
                    Edit Customer

                </button>
            </div>
            <div className="space-y-4">
                {/* Customer profile */}
                <section className="relative overflow-hidden rounded-[16px] border border-slate-200 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.06)] dark:border-slate-700 dark:bg-slate-800">
                    <div className="pointer-events-none absolute right-0 top-0 h-full w-[36%] bg-gradient-to-l from-primary-50/80 to-transparent dark:from-primary-950/20" />
                    <div className="p-4 sm:p-5 lg:p-6">
                        <div className="relative flex flex-col gap-5  lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                                <div className="min-w-0">
                                    <h1 className="truncate text-[23px] font-bold tracking-[-0.025em] text-slate-950 dark:text-white sm:text-[30px]">
                                        {customer.name || "Unnamed Customer"}
                                    </h1>

                                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] font-medium text-slate-500 dark:text-slate-400 sm:text-[13px]">
                                        <span className="inline-flex items-center gap-2">
                                            <Icon
                                                icon="solar:bell-linear"
                                                className="h-4 w-4 shrink-0"
                                            />
                                            Notifications
                                        </span>

                                        <span
                                            className={[
                                                "inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold",
                                                customer.isNotify
                                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                                    : "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
                                            ].join(" ")}
                                        >
                                            {customer.isNotify ? "ON" : "OFF"}
                                        </span>

                                        <span className="hidden h-5 w-px bg-slate-200 dark:bg-slate-700 sm:block" />

                                        <span className="inline-flex min-w-0 items-center gap-2">
                                            <Icon
                                                icon="solar:clock-circle-linear"
                                                className="h-4 w-4 shrink-0"
                                            />
                                            <span>Updated</span>
                                            <strong className="truncate font-semibold text-primary-600 dark:text-primary-300">
                                                {formatDate(customer.lastUpdated)}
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
                        <div className="grid mt-4 border-t border-slate-100 pt-4 dark:border-slate-600 grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-slate-800">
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

                {/* Measurements */}
                <section className="rounded-[16px] border border-slate-200 bg-white p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:border-slate-700 dark:bg-slate-800 sm:p-5 lg:p-6">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <Icon
                                icon="solar:ruler-cross-pen-linear"
                                className="h-5 w-5"
                            />
                            <h2 className="truncate text-[17px] font-bold text-slate-950 dark:text-white">
                                Measurements
                            </h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                        {measurementFields.map((field) => (
                            <MeasurementCard
                                key={field.name}
                                label={field.label}
                                value={displayValue(
                                    measurements[field.name] as
                                    | string
                                    | number
                                    | boolean
                                    | undefined,
                                    typeof measurements[field.name] === "number" ? '"' : ""
                                )}
                            />
                        ))}

                        <MeasurementCard
                            label="Slai"
                            value={displayValue(measurements.slai)}
                            highlighted
                        />
                    </div>

                    <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-600 sm:flex-row sm:items-center">
                        <div className="flex flex-wrap gap-2 lg:gap-2.5">
                            {optionFields.map((field) => (
                                <OptionBadge
                                    key={field.name}
                                    label={field.label}
                                    enabled={Boolean(measurements[field.name])}
                                />
                            ))}
                        </div>
                    </div>
                </section>

                {/* Notes */}
                <section className="rounded-[16px] border border-slate-200 bg-white p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-800 sm:p-5 lg:p-6">
                    <div className="mb-4 flex items-center gap-3">
                        <Icon icon="solar:notes-linear" className="h-5 w-5" />
                        <div className="min-w-0">
                            <h2 className="text-[17px] font-bold text-slate-950 dark:text-white">
                                Notes & Details
                            </h2>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <NotePanel
                            title="Message"
                            value={measurements.message}
                            tone="purple"
                        />

                        <NotePanel
                            title="Extra Detail"
                            value={measurements.detail}
                            tone="blue"
                        />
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

interface MeasurementCardProps {
    label: string;
    value: string;
    highlighted?: boolean;
}

function MeasurementCard({
    label,
    value,
    highlighted = false,
}: MeasurementCardProps) {
    return (
        <div
            className={[
                "flex min-h-[74px] min-w-0 flex-col justify-between rounded-[10px] border p-3 transition-all",
                false
                    ? "border-primary-200 bg-primary-50 dark:border-primary-900 dark:bg-primary-950/30"
                    : "border-slate-200 bg-white hover:border-primary-200 hover:bg-primary-50/40 dark:border-slate-600 dark:bg-slate-900/80 dark:hover:border-primary-900 dark:hover:bg-primary-950/15",
            ].join(" ")}
        >
            <span
                className={[
                    "truncate text-[10px] font-bold uppercase tracking-[0.06em]",
                    highlighted
                        ? "text-primary-600 dark:text-primary-300"
                        : "text-slate-500 dark:text-slate-400",
                ].join(" ")}
            >
                {label}
            </span>

            <span
                className={[
                    "mt-3 self-end truncate text-[14px] font-bold",
                    highlighted
                        ? "text-primary-700 dark:text-primary-200"
                        : "text-slate-950 dark:text-white",
                ].join(" ")}
            >
                {value}
            </span>
        </div>
    );
}

interface OptionBadgeProps {
    label: string;
    enabled: boolean;
}

function OptionBadge({ label, enabled }: OptionBadgeProps) {
    return (
        <div className="flex min-w-[135px] flex-1 items-center justify-between gap-4 rounded-[10px] border border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-slate-600 dark:bg-slate-900/80">
            <span className="truncate text-[13px] font-bold text-slate-700 dark:text-slate-200">
                {label}
            </span>

            <span
                className={[
                    "shrink-0 rounded-[8px] px-3 py-1 text-[12px] font-bold",
                    enabled
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300",
                ].join(" ")}
            >
                {enabled ? "Yes" : "No"}
            </span>
        </div>
    );
}

interface NotePanelProps {
    title: string;
    value?: string;
    tone: "purple" | "blue";
}

function NotePanel({ title, value, tone }: NotePanelProps) {
    const isPurple = tone === "purple";

    return (
        <div
            className={[
                "w-full rounded-[10px] border px-4 py-3.5 sm:px-5 sm:py-4",
                isPurple
                    ? "border-primary-100 bg-primary-50/65 dark:border-primary-900 dark:bg-primary-950/20"
                    : "border-blue-100 bg-blue-50/65 dark:border-blue-900 dark:bg-blue-950/20",
            ].join(" ")}
        >
            <p
                className={[
                    "text-[10px] font-bold uppercase tracking-[0.08em]",
                    isPurple
                        ? "text-primary-600 dark:text-primary-300"
                        : "text-blue-600 dark:text-blue-300",
                ].join(" ")}
            >
                {title}
            </p>

            <p className="mt-2 whitespace-pre-wrap break-words text-[13px] leading-6 text-slate-800 dark:text-slate-200 sm:text-[14px]">
                {value?.trim() || "No information added."}
            </p>
        </div>
    );
}
