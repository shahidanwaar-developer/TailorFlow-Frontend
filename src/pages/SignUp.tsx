import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { register_admin } from "../DAL/auth";

export default function Signup() {
    const [username, setUsername] = useState("");
    const [shopName, setShopName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!username.trim() || !email.trim() || !password.trim()) {
            enqueueSnackbar("Username, email and password are required", {
                variant: "error",
            });
            return;
        }
        setIsLoading(true);

        const response = await register_admin({
            username,
            email,
            password,
            shopName,
            phone,
        });
        console.log(response, "tttttttt");
        if (response.status === 201) {
            console.log(response, "uuuuuuuuuu");

            enqueueSnackbar(response?.message || "Signup successful. Please login now.", {
                variant: "success",
            });
            navigate("/login", { replace: true });

            setIsLoading(false);
        } else {
            enqueueSnackbar(response?.message || "Cannot signup right now", {
                variant: "error",
            });
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("token");
        const adminEmail = localStorage.getItem("admin_email");

        if (token || adminEmail) {
            navigate("/customers");
        }
    }, [navigate]);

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
                                    Start managing your tailoring business smarter.
                                </h2>

                                <p className="mt-4 text-[15px] leading-7 text-white/75 xl:text-[16px]">
                                    Create your TailorFlow admin account to manage customers,
                                    orders, measurements and shop activity from one simple portal.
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
                                    Save client details.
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
                                    Track work easily.
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Right Signup Section */}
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
                            <h2 className="portal-auth-title mt-4 lg:mt-0">
                                Create account
                            </h2>

                            <p className="portal-auth-subtitle">
                                Register your TailorFlow admin account to continue.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="portal-form mt-6 sm:mt-7">
                            {/* Username */}
                            <div className="flex gap-3">
                                <div className="portal-field">
                                    <label className="portal-label">Username*</label>

                                    <div className="portal-input-wrap">
                                        <Icon
                                            icon="solar:user-linear"
                                            className="portal-input-icon"
                                        />

                                        <input
                                            type="text"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            placeholder="Enter username"
                                            className="portal-input-with-icon"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Shop Name */}
                                <div className="portal-field">
                                    <label className="portal-label">Shop Name</label>

                                    <div className="portal-input-wrap">
                                        <Icon
                                            icon="solar:shop-linear"
                                            className="portal-input-icon"
                                        />

                                        <input
                                            type="text"
                                            value={shopName}
                                            onChange={(e) => setShopName(e.target.value)}
                                            placeholder="Enter shop name"
                                            className="portal-input-with-icon"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Phone */}
                            <div className="portal-field">
                                <label className="portal-label">Phone</label>

                                <div className="portal-input-wrap">
                                    <Icon
                                        icon="solar:phone-linear"
                                        className="portal-input-icon"
                                    />

                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="Enter phone number"
                                        className="portal-input-with-icon"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="portal-field">
                                <label className="portal-label">Email*</label>

                                <div className="portal-input-wrap">
                                    <Icon
                                        icon="solar:letter-linear"
                                        className="portal-input-icon"
                                    />

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter email address"
                                        className="portal-input-with-icon"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="portal-field">
                                <label className="portal-label">Password*</label>

                                <div className="portal-input-wrap">
                                    <Icon
                                        icon="solar:lock-password-linear"
                                        className="portal-input-icon"
                                    />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter password"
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

                            {/* Signup Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="portal-btn portal-btn-primary portal-btn-full"
                            >
                                {isLoading ? (
                                    <>
                                        <span className="portal-loader" />
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        <Icon icon="solar:user-plus-linear" className="text-xl" />
                                        Create Account
                                    </>
                                )}
                            </button>

                            {/* Login Link */}
                            <button
                                type="button"
                                onClick={() => navigate("/login")}
                                className="portal-btn portal-btn-secondary portal-btn-full"
                            >
                                <Icon icon="solar:login-3-linear" className="text-xl" />
                                Already have an account? Login
                            </button>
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