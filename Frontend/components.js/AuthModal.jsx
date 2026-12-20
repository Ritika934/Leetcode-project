import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { Eye, EyeOff, X, Loader } from "lucide-react";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import signInWithGoogle from "../pages/firebaseConf";
import axiosclient from "../axiosclient";
import { LoginUser, registerUser, checkAuth } from "../authslice";

const loginSchema = z.object({
    emailId: z.string().email("Invalid Email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

const signupSchema = z.object({
    FirstName: z.string().min(2, "Name must be at least 2 characters"),
    emailId: z.string().email("Invalid Email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

function AuthModal({ isOpen, initialMode = "login", onClose, onSuccess, subtitle }) {
    const dispatch = useDispatch();
    const { isAuthenticated } = useSelector((state) => state.slice1);
    const [mode, setMode] = useState(initialMode);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        setMode(initialMode);
        setError(null);
    }, [initialMode, isOpen]);

    useEffect(() => {
        if (isOpen && isAuthenticated) {
            onSuccess?.();
            onClose?.();
        }
    }, [isAuthenticated, isOpen, onClose, onSuccess]);

    const {
        register: regLogin,
        handleSubmit: submitLogin,
        formState: { errors: loginErrors },
    } = useForm({ resolver: zodResolver(loginSchema) });

    const {
        register: regSignup,
        handleSubmit: submitSignup,
        formState: { errors: signupErrors },
    } = useForm({ resolver: zodResolver(signupSchema) });

    if (!isOpen) return null;

    const onLoginSubmit = async (data) => {
        setError(null);
        setSubmitting(true);
        try {
            const response = await dispatch(LoginUser(data));
            if (response.type === "slice1/login/rejected") {
                setError(response.payload?.response?.data?.message || "Invalid credentials");
            } else {
                await dispatch(checkAuth());
                onSuccess?.();
                onClose?.();
            }
        } catch {
            setError("Failed to log in. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const onSignupSubmit = async (data) => {
        setError(null);
        setSubmitting(true);
        try {
            const response = await dispatch(registerUser(data));
            if (response.type === "slice1/register/rejected") {
                setError(response.payload?.response?.data || "Registration failed. Please check your details.");
            } else {
                await dispatch(checkAuth());
                onSuccess?.();
                onClose?.();
            }
        } catch {
            setError("Failed to sign up. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError(null);
        setSubmitting(true);
        try {
            const auth = getAuth();
            await setPersistence(auth, browserLocalPersistence);
            const result = await signInWithGoogle();
            const gUser = result.user;

            const response = await axiosclient.post("/api/auth/google", {
                emailId: gUser.email,
                FirstName: gUser.displayName || gUser.email?.split("@")[0],
                _id: gUser.uid,
                photoURL: gUser.photoURL,
            });

            if (response.status === 201 || response.status === 200) {
                await dispatch(checkAuth());
                onSuccess?.();
                onClose?.();
            }
        } catch (err) {
            console.error("Google sign-in error:", err);
            if (err.code !== "auth/popup-closed-by-user") {
                setError("Failed to sign in with Google. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose?.();
            }}
        >
            <div className="relative w-full max-w-md bg-zinc-950/95 border border-yellow-400/50 rounded-2xl p-8 shadow-[0_12px_50px_rgba(0,0,0,0.9)] text-white font-sans">
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-4 top-4 p-1.5 rounded-lg text-zinc-400 hover:text-yellow-400 hover:bg-zinc-900 transition-colors cursor-pointer"
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                )}

                <div className="text-center mb-6">
                    <h2 className="text-3xl font-black tracking-tight text-white">
                        APEX<span className="text-yellow-400 italic">CODE</span>
                    </h2>
                    <p className="mt-1.5 text-sm text-zinc-400">
                        {subtitle || (mode === "login" ? "Sign in to your account" : "Create your free account")}
                    </p>
                </div>

                {mode === "login" ? (
                    <form onSubmit={submitLogin(onLoginSubmit)} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">Email</label>
                            <input
                                type="email"
                                className="w-full px-3.5 py-2.5 bg-black text-white border border-yellow-400/40 rounded-xl focus:outline-none focus:border-yellow-400 placeholder:text-zinc-600 text-sm"
                                placeholder="you@example.com"
                                {...regLogin("emailId")}
                            />
                            {loginErrors.emailId && (
                                <span className="text-xs text-rose-400 mt-1 block">{loginErrors.emailId.message}</span>
                            )}
                        </div>

                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="w-full px-3.5 py-2.5 bg-black text-white border border-yellow-400/40 rounded-xl focus:outline-none focus:border-yellow-400 placeholder:text-zinc-600 text-sm pr-10"
                                    placeholder="••••••••"
                                    {...regLogin("password")}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 hover:text-yellow-400 cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {loginErrors.password && (
                                <span className="text-xs text-rose-400 mt-1 block">{loginErrors.password.message}</span>
                            )}
                        </div>

                        {error && (
                            <div className="p-2.5 text-xs text-center text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-2.5 px-4 font-black text-black bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-all shadow-[0_0_15px_rgba(250,204,21,0.25)] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {submitting ? <Loader size={16} className="animate-spin" /> : "Log In"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={submitSignup(onSignupSubmit)} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">First Name</label>
                            <input
                                type="text"
                                className="w-full px-3.5 py-2.5 bg-black text-white border border-yellow-400/40 rounded-xl focus:outline-none focus:border-yellow-400 placeholder:text-zinc-600 text-sm"
                                placeholder="Your Name"
                                {...regSignup("FirstName")}
                            />
                            {signupErrors.FirstName && (
                                <span className="text-xs text-rose-400 mt-1 block">{signupErrors.FirstName.message}</span>
                            )}
                        </div>

                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">Email</label>
                            <input
                                type="email"
                                className="w-full px-3.5 py-2.5 bg-black text-white border border-yellow-400/40 rounded-xl focus:outline-none focus:border-yellow-400 placeholder:text-zinc-600 text-sm"
                                placeholder="you@example.com"
                                {...regSignup("emailId")}
                            />
                            {signupErrors.emailId && (
                                <span className="text-xs text-rose-400 mt-1 block">{signupErrors.emailId.message}</span>
                            )}
                        </div>

                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="w-full px-3.5 py-2.5 bg-black text-white border border-yellow-400/40 rounded-xl focus:outline-none focus:border-yellow-400 placeholder:text-zinc-600 text-sm pr-10"
                                    placeholder="••••••••"
                                    {...regSignup("password")}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 hover:text-yellow-400 cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {signupErrors.password && (
                                <span className="text-xs text-rose-400 mt-1 block">{signupErrors.password.message}</span>
                            )}
                        </div>

                        {error && (
                            <div className="p-2.5 text-xs text-center text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-2.5 px-4 font-black text-black bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-all shadow-[0_0_15px_rgba(250,204,21,0.25)] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {submitting ? <Loader size={16} className="animate-spin" /> : "Sign Up"}
                        </button>
                    </form>
                )}

                <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-zinc-800" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                        <span className="px-2 bg-zinc-950 text-zinc-400">Or continue with</span>
                    </div>
                </div>

                <div className="flex justify-center">
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={handleGoogleSignIn}
                        className="w-full py-2.5 px-4 rounded-xl border border-yellow-400/40 bg-black hover:border-yellow-400 hover:bg-zinc-900 text-white text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                        </svg>
                        <span>Continue with Google</span>
                    </button>
                </div>

                <div className="text-center text-xs text-zinc-400 mt-5">
                    {mode === "login" ? (
                        <>
                            Don't have an account?{" "}
                            <button
                                type="button"
                                onClick={() => { setMode("signup"); setError(null); }}
                                className="font-bold text-yellow-400 hover:text-yellow-300 cursor-pointer"
                            >
                                Sign up
                            </button>
                        </>
                    ) : (
                        <>
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={() => { setMode("login"); setError(null); }}
                                className="font-bold text-yellow-400 hover:text-yellow-300 cursor-pointer"
                            >
                                Log in
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AuthModal;
