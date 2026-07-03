import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";

interface LoginProps {
    onLogin?: () => void;
    // onSwitchToSignup?: () => void;
    // onSwitchToForgotPassword?: () => void;
}

export default function Login({
    onLogin,
    // onSwitchToSignup,
    // onSwitchToForgotPassword,
}: LoginProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setIsLoading(true);
        console.log({
            email,
            password,
        });
        if ((email === "tailor@gmail.com" || email === "shahidalirajpoot2@gmail.com") && (password === "123" || password === "shahidalirajpoot2@gmail.com")) {
            // onLogin ? onLogin() : null;
            localStorage.setItem("admin_email", email);
            enqueueSnackbar("Login Successful", { variant: "success" });
            navigate(`/customers`, { replace: true });
        } else if (email === "tailor@gmail.com") {
            enqueueSnackbar("Login Failed! please enter correct Password", { variant: "error" });
        } else if (password === "123") {
            enqueueSnackbar("Login Failed! please enter correct Email", { variant: "error" });
        } else {
            enqueueSnackbar("Login Failed! please enter correct email & Password", { variant: "error" });
        }
        setIsLoading(false);
    };

    useEffect(() => {
        const tempToken = localStorage.getItem("admin_email");
        if (tempToken) {
            navigate("/customers");
        }
    }, [])

    return (
        <main className="portal-auth-shell">
            <section className="portal-auth-grid">
                {/* Left Brand Section */}
                <aside
                    className="portal-auth-brand-panel"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(46, 16, 101, 0.9), rgba(46, 16, 101, 0.68)), url('/tailor-login-bg.jpg')",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    <div className="flex h-full w-full flex-col justify-center gap-7 px-8 py-8 xl:px-12 xl:py-10">
                        <div>
                            <div className="portal-brand">
                                <div className="portal-brand-icon">
                                    <Icon icon="mdi:sewing-machine" className="text-2xl" />
                                </div>

                                <div>
                                    <h1 className="text-[22px] font-bold leading-none text-white">
                                        TailorFlow
                                    </h1>
                                    <p className="mt-1 text-[12px] text-white/70">
                                        Smart Tailoring Management
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 max-w-[520px] xl:mt-6">

                                <h2 className="mt-5 text-[30px] font-bold leading-tight tracking-[-0.025em] text-white xl:text-[38px]">
                                    Manage customers, orders and measurements with ease.
                                </h2>

                                <p className="mt-4 text-[15px] leading-7 text-white/75 xl:text-[16px]">
                                    A simple portal for tailors to organize daily work, track
                                    orders, manage customers and grow their shop.
                                </p>
                            </div>
                        </div>

                        <div className="grid max-w-[520px] grid-cols-2 gap-3">
                            <div className="rounded-[14px] border border-white/10 bg-white/10 p-4">
                                <Icon
                                    icon="solar:users-group-rounded-linear"
                                    className="text-2xl text-white"
                                />
                                <p className="mt-2 text-[13px] font-semibold text-white">
                                    Customers
                                </p>
                                <p className="mt-1 text-[12px] leading-5 text-white/60">
                                    Manage client profiles.
                                </p>
                            </div>

                            <div className="rounded-[14px] border border-white/10 bg-white/10 p-4">
                                <Icon
                                    icon="solar:clipboard-list-linear"
                                    className="text-2xl text-white"
                                />
                                <p className="mt-2 text-[13px] font-semibold text-white">
                                    Orders
                                </p>
                                <p className="mt-1 text-[12px] leading-5 text-white/60">
                                    Track progress easily.
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Right Login Section */}
                <div className="portal-auth-card-wrap">
                    <div className="portal-auth-card">
                        {/* Mobile Brand */}
                        <div className="portal-brand mb-6 lg:mb-0 lg:hidden">
                            <div className="portal-brand-icon">
                                <Icon icon="mdi:sewing-machine" className="text-2xl" />
                            </div>

                            <div>
                                <h1 className="portal-brand-title">TailorFlow</h1>
                                <p className="portal-brand-subtitle">
                                    Smart Tailoring Management
                                </p>
                            </div>
                        </div>

                        <div>
                            <h2 className="portal-auth-title mt-4 lg:mt-0">Welcome back!</h2>

                            <p className="portal-auth-subtitle">
                                Login to your TailorFlow account to continue.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="portal-form mt-6 sm:mt-7">
                            {/* Email */}
                            <div className="portal-field">
                                <label className="portal-label">Email</label>

                                <div className="portal-input-wrap">
                                    <Icon
                                        icon="solar:user-linear"
                                        className="portal-input-icon"
                                    />

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email or username"
                                        className="portal-input-with-icon"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="portal-field">
                                <label className="portal-label">Password</label>

                                <div className="portal-input-wrap">
                                    <Icon
                                        icon="solar:lock-password-linear"
                                        className="portal-input-icon"
                                    />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className="portal-input-with-icon pr-10"
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="portal-input-action"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        <Icon
                                            icon={
                                                showPassword
                                                    ? "solar:eye-closed-linear"
                                                    : "solar:eye-linear"
                                            }
                                            className="text-xl"
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* Remember + Forgot */}
                            {/* <div className="flex flex-wrap items-center justify-end gap-3">
                                <label className="portal-checkbox-row">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="portal-checkbox"
                                    />
                                    Remember me
                                </label>

                                <button
                                    type="button"
                                    onClick={onSwitchToForgotPassword}
                                    className="portal-link"
                                >
                                    Forgot Password?
                                </button>
                            </div> */}

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="portal-btn portal-btn-primary portal-btn-full"
                            >
                                {isLoading ? (
                                    <>
                                        <span className="portal-loader" />
                                        Logging in...
                                    </>
                                ) : (
                                    <>
                                        <Icon icon="solar:login-3-linear" className="text-xl" />
                                        Login
                                    </>
                                )}
                            </button>

                            {/* Divider */}
                            {/* <div className="flex items-center gap-4">
                                <div className="portal-divider flex-1" />
                                <span className="text-[12px] font-semibold text-slate-400 dark:text-slate-500">
                                    OR
                                </span>
                                <div className="portal-divider flex-1" />
                            </div> */}

                            {/* Register */}
                            {/* <button
                                type="button"
                                onClick={onSwitchToSignup}
                                className="portal-btn portal-btn-secondary portal-btn-full"
                            >
                                <Icon icon="solar:shield-user-linear" className="text-xl" />
                                Register as New Admin
                            </button> */}
                        </form>

                        <p className="portal-auth-footer">
                            © 2024 TailorFlow. All rights reserved.
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}