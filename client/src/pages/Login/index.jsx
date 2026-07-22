import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { FiEye, FiEyeOff, FiMail, FiLock } from "react-icons/fi";
import { FaGithub, FaFacebook } from "react-icons/fa";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";

import { loginUser as loginAPI } from "@/api/auth.api";
import { googleLogin as googleLoginAPI } from "@/api/google.api";
import { useAuth } from "@/context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const response = await loginAPI({
        email: data.email,
        password: data.password,
      });

      loginUser({
        token: response.token,
        user: response.user,
      });

      toast.success(response.message || "Login Successful");

      reset();

      navigate("/dashboard");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Login Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setGoogleLoading(true);

      const response = await googleLoginAPI(
        credentialResponse.credential
      );

      loginUser({
        token: response.token,
        user: response.user,
      });

      toast.success(
        response.message || "Google Login Successful"
      );

      navigate("/dashboard");
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          "Google Login Failed"
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-5">

      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/70 p-8 backdrop-blur-xl">

        <div className="mb-8 text-center">

          <h1 className="text-4xl font-bold text-white">
            Welcome Back
          </h1>

          <p className="mt-3 text-slate-400">
            Login to continue your AI Interview journey
          </p>

        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >

          <div>

            <label className="mb-2 block text-sm text-slate-300">
              Email
            </label>

            <div className="relative">

              <FiMail className="absolute left-4 top-4 text-slate-500" />

              <input
                type="email"
                placeholder="john@gmail.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Invalid email address",
                  },
                })}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pl-12 pr-4 text-white outline-none focus:border-blue-500"
              />

            </div>

            <p className="mt-1 text-sm text-red-400">
              {errors.email?.message}
            </p>

          </div>

          <div>

            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>

            <div className="relative">

              <FiLock className="absolute left-4 top-4 text-slate-500" />

              <input
                type={
                  showPassword ? "text" : "password"
                }
                {...register("password", {
                  required: "Password is required",
                })}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pl-12 pr-12 text-white outline-none focus:border-blue-500"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-4 text-slate-400"
              >
                {showPassword ? (
                  <FiEyeOff />
                ) : (
                  <FiEye />
                )}
              </button>

            </div>

            <p className="mt-1 text-sm text-red-400">
              {errors.password?.message}
            </p>

          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl py-3 font-semibold text-white transition ${
              loading
                ? "cursor-not-allowed bg-slate-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading
              ? "Logging In..."
              : "Login"}
          </button>

        </form>

        <div className="relative my-7">

          <div className="border-t border-slate-700"></div>

          <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 bg-slate-900 px-4 text-sm text-slate-400">
            OR
          </span>

        </div>

        <div className="space-y-4">

          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() =>
              toast.error("Google Login Failed")
            }
            useOneTap
          />

          {/* <button
            disabled
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-700 py-3 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaGithub size={20} />
            Continue with GitHub
            <span className="text-xs text-slate-400">
              (Coming Soon)
            </span>
          </button>

          <button
            disabled
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-700 py-3 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaFacebook size={20} />
            Continue with Facebook
            <span className="text-xs text-slate-400">
              (Coming Soon)
            </span>
          </button> */}

        </div>

        {googleLoading && (
          <p className="mt-4 text-center text-sm text-slate-400">
            Signing you in with Google...
          </p>
        )}

        <p className="mt-8 text-center text-slate-400">

          Don't have an account?

          <Link
            to="/register"
            className="ml-2 text-blue-400 hover:underline"
          >
            Register
          </Link>

        </p>

      </div>

    </div>
  );
};

export default Login;