import { Icon } from "@iconify/react";
import { useEffect, useState } from "react";
import { enqueueSnackbar } from "notistack";

import type { OrderStatus } from "../../lib/orderType";
import { update_order_status_by_id } from "../../DAL/order";

type UpdateOrderStatusProps = {
    selectedOrder: any;
    onClose: () => void;
    onUpdated?: (order: any) => void;
};

const statusOptions: Array<{
    value: OrderStatus;
    label: string;
    description: string;
    icon: string;
}> = [
        {
            value: "Pending",
            label: "Pending",
            description: "Waiting to be started",
            icon: "lucide:clock-3",
        },
        {
            value: "In Progress",
            label: "In Progress",
            description: "Stitching work has started",
            icon: "lucide:scissors",
        },
        {
            value: "Completed",
            label: "Completed",
            description: "Stitching has been completed",
            icon: "lucide:circle-check-big",
        },
        {
            value: "Delivered",
            label: "Delivered",
            description: "Order handed to customer",
            icon: "lucide:package-check",
        },
    ];

export default function UpdateOrderStatus({
    selectedOrder,
    onClose,
    onUpdated,
}: UpdateOrderStatusProps) {
    const [selectedStatus, setSelectedStatus] =
        useState<OrderStatus>("Pending");

    const [totalAmount, setTotalAmount] = useState(0);
    const [advancePaid, setAdvancedPaid] = useState(0);
    const [remainingAmount, setRemainingAmount] = useState(0);

    const [paymentDone, setPaymentDone] = useState(false);
    const [morePaid, setMorePaid] = useState(0);
    const [isStatusLoading, setIsStatusLoading] =
        useState(false);

    const displayedPaidAmount = paymentDone
        ? totalAmount
        : Math.max(advancePaid + Number(morePaid || 0), 0);

    const displayedRemainingAmount = paymentDone
        ? 0
        : Number(remainingAmount - morePaid || 0);

    const formatAmount = (amount: number) =>
        `Rs. ${amount.toLocaleString()}`;

    const isSameStatus =
        selectedStatus === (selectedOrder?.orderStatus || "Pending") && remainingAmount ===  0;

    const handleStatusUpdate = async () => {
        if (!selectedOrder?._id) {
            enqueueSnackbar("Order information is missing", {
                variant: "error",
            });

            return;
        }

        if (isSameStatus) {
  enqueueSnackbar(
    "Please select a different order status",
    {
      variant: "info",
    }
  );

  return;
}

        setIsStatusLoading(true);

        const payload: {
            orderStatus: OrderStatus;
            paymentDone?: boolean;
            pendingAmount?: number;
        } = {
            orderStatus: selectedStatus,
        };

        if (selectedStatus === "Delivered") {
            payload.paymentDone = paymentDone;
            payload.pendingAmount = paymentDone
                ? 0
                : remainingAmount - morePaid;
        }

        console.log(payload, "payload......");


        const response =
            await update_order_status_by_id(
                payload,
                selectedOrder._id
            );
        if (response?.status === 200) {
            const updatedOrder = response?.order;

            enqueueSnackbar(
                response?.message ||
                "Order status updated successfully", { variant: "success", });
            onUpdated?.(updatedOrder);
            onClose();
        }
        else {
            enqueueSnackbar(
                response?.message ||
                "Unable to update order status", { variant: "error", });
            setIsStatusLoading(false);
        }
    };

    useEffect(() => {
        if (!selectedOrder) return;
        console.log(selectedOrder, "vvvvvvvvv");
        setSelectedStatus(selectedOrder.orderStatus || "Pending");
        setPaymentDone(selectedOrder.paymentStatus === "Paid");
        setRemainingAmount(Number(selectedOrder?.remainingAmount || 0));
        setAdvancedPaid(Number(selectedOrder?.advancePaid || 0));
        setTotalAmount(Number(selectedOrder?.totalAmount || 0));
        setMorePaid(0);
        setIsStatusLoading(false);
    }, [selectedOrder]);

    return (
        <div className="space-y-5">
            <div>
                <div className="mb-3">
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        This order is currently marked as{" "}
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {selectedOrder?.orderStatus || "Pending"}
                        </span>
                        . Select the new stage that best represents its current progress.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {statusOptions.map((status) => {
                        const isSelected =
                            selectedStatus === status.value;

                        const isPreviousStatus =
                            selectedOrder?.orderStatus === status.value;

                        return (
                            <button
                                key={status.value}
                                type="button"
                                onClick={() =>
                                    setSelectedStatus(status.value)
                                }
                                aria-pressed={isSelected}
                                className={`group flex min-h-[76px] items-center gap-3 rounded-xl border p-3 text-left transition-all ${isSelected
                                    ? "border-primary-500 bg-primary-50 shadow-[0_0_0_3px_rgba(124,58,237,0.08)] dark:border-primary-400 dark:bg-primary-500/10"
                                    : "border-slate-200 bg-white hover:border-primary-200 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-primary-500/40 dark:hover:bg-slate-800"
                                    }`}
                            >
                                <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${isSelected
                                        ? "bg-primary-600 text-white"
                                        : "bg-slate-100 text-slate-500 group-hover:bg-primary-100 group-hover:text-primary-600 dark:bg-slate-800 dark:text-slate-400"
                                        }`}
                                >
                                    <Icon
                                        icon={status.icon}
                                        className="h-5 w-5"
                                    />
                                </span>

                                <span className="min-w-0 flex-1">
                                    <span className="flex flex-wrap items-center gap-1.5">
                                        <span
                                            className={`text-sm font-bold ${isSelected
                                                ? "text-primary-700 dark:text-primary-300"
                                                : "text-slate-800 dark:text-slate-200"
                                                }`}
                                        >
                                            {status.label}
                                        </span>

                                        {isPreviousStatus && (
                                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                                                Current
                                            </span>
                                        )}
                                    </span>

                                    <span className="mt-0.5 block text-xs leading-4 text-slate-500 dark:text-slate-400">
                                        {isPreviousStatus
                                            ? `The order is currently in the ${status.label.toLowerCase()} stage.`
                                            : status.description}
                                    </span>
                                </span>

                                <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${isSelected
                                        ? "border-primary-600 bg-primary-600 text-white"
                                        : "border-slate-300 text-transparent dark:border-slate-600"
                                        }`}
                                >
                                    <Icon
                                        icon="lucide:check"
                                        className="h-3 w-3"
                                    />
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>


            {/* Delivered payment section */}
            {selectedStatus === "Delivered" && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                    <div className="mb-4 flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            <Icon
                                icon="lucide:wallet-cards"
                                className="h-4.5 w-4.5"
                            />
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                Payment Confirmation
                            </h4>

                            <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                                Review the received and remaining payment before marking
                                this order as delivered.
                            </p>
                        </div>
                    </div>

                    {/* Payment summary */}
                    <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {/* Total amount */}
                        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                            <div className="mb-2 flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                    <Icon
                                        icon="lucide:receipt-text"
                                        className="h-3.5 w-3.5"
                                    />
                                </span>

                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Total Amount
                                </span>
                            </div>

                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {formatAmount(totalAmount)}
                            </p>
                        </div>

                        {/* Paid amount */}
                        <div className="rounded-xl border border-emerald-200 bg-white p-3 dark:border-emerald-500/20 dark:bg-slate-900">
                            <div className="mb-2 flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <Icon
                                        icon="lucide:circle-check-big"
                                        className="h-3.5 w-3.5"
                                    />
                                </span>

                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Paid Amount
                                </span>
                            </div>

                            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                {formatAmount(displayedPaidAmount)}
                            </p>

                            {!paymentDone && displayedPaidAmount !== advancePaid && (
                                <p className="mt-1 text-[10px] text-slate-400">
                                    Previously {formatAmount(advancePaid)}
                                </p>
                            )}
                        </div>

                        {/* Remaining amount */}
                        <div className="rounded-xl border border-amber-200 bg-white p-3 dark:border-amber-500/20 dark:bg-slate-900">
                            <div className="mb-2 flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                                    <Icon
                                        icon="lucide:clock-3"
                                        className="h-3.5 w-3.5"
                                    />
                                </span>

                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Remaining
                                </span>
                            </div>

                            <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                                {formatAmount(displayedRemainingAmount)}
                            </p>
                        </div>
                    </div>

                    {/* Full payment switch */}
                    {remainingAmount !==0 &&<label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-white p-3.5 transition hover:border-emerald-300 dark:border-emerald-500/20 dark:bg-slate-900 dark:hover:border-emerald-500/40">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                <Icon
                                    icon="lucide:badge-check"
                                    className="h-4.5 w-4.5"
                                />
                            </span>

                            <span>
                                <span className="block text-sm font-bold text-slate-800 dark:text-slate-200">
                                    Full payment received
                                </span>

                                <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                    Mark the complete order amount as paid
                                </span>
                            </span>
                        </div>

                        <span className="relative inline-flex shrink-0">
                            <input
                                type="checkbox"
                                checked={paymentDone}
                                onChange={(event) => {
                                    const checked = event.target.checked;
                                    setPaymentDone(checked);
                                    setMorePaid(checked ? remainingAmount : 0);
                                }}
                                className="peer sr-only"
                            />

                            <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-emerald-500 dark:bg-slate-700" />

                            <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
                        </span>
                    </label>}

                    {/* Remaining payment input */}
                    {!paymentDone && remainingAmount !==0 && (
                        <div className="mt-4">
                            <label className="portal-label mb-1">
                                Amount Received Now
                            </label>

                            <div className="portal-input-wrap">
                                <Icon
                                    icon="lucide:banknote"
                                    className="portal-input-icon"
                                />

                                <input
                                    type="number"
                                    min="0"
                                    max={remainingAmount}
                                    value={morePaid}
                                    onChange={(event) => {
                                        const value = Number(event.target.value) || 0;

                                        setMorePaid(
                                            Math.min(Math.max(value, 0), remainingAmount)
                                        );
                                    }}
                                    className="portal-input-with-icon"
                                    placeholder="Enter remaining amount"
                                />
                            </div>

                            <div className="mt-2 flex items-center justify-between gap-3 text-xs">
                                <span className="text-slate-500 dark:text-slate-400">
                                    Previously paid
                                </span>

                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {formatAmount(advancePaid)}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {selectedStatus === "Completed" && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-500/25 dark:bg-amber-500/10">
                    <Icon
                        icon="lucide:triangle-alert"
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600 dark:text-amber-400"
                    />

                    <p className="text-xs leading-5 text-amber-800 dark:text-amber-300">
                        Verify that all clothes are fully stitched and ready. The
                        customer will receive a completion notification.
                    </p>
                </div>
            )}

            {selectedStatus === "Delivered" && (
                <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 dark:border-rose-500/25 dark:bg-rose-500/10">
                    <Icon
                        icon="lucide:package-check"
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400"
                    />

                    <p className="text-xs leading-5 text-rose-800 dark:text-rose-300">
                        Verify order handover and payment details. The customer will
                        receive a delivery notification.
                    </p>
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-700">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isStatusLoading}
                    className="portal-btn portal-btn-secondary w-full sm:w-auto"
                >
                    <Icon
                        icon="lucide:x"
                        className="h-4 w-4"
                    />
                    Close
                </button>

                <button
                    type="button"
                    onClick={handleStatusUpdate}
                    disabled={isStatusLoading || isSameStatus}
                    className="portal-btn portal-btn-primary w-full sm:min-w-[150px] sm:w-auto"
                >
                    {isStatusLoading ? (
                        <>
                            <span className="portal-loader" />
                            Updating...
                        </>
                    ) : (
                        <>
                            <Icon
                                icon="lucide:circle-check-big"
                                className="h-4 w-4"
                            />
                            Update Status
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}