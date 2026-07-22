import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { FiEye, FiEyeOff, FiUser, FiMail, FiLock } from "react-icons/fi";
import toast from "react-hot-toast";

import { registerUser } from "@/api/auth.api";
import { useAuth } from "@/context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const response = await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      loginUser({
        token: response.token,
        user: response.user,
      });

      toast.success(response.message || "Account Created Successfully!");

      reset();

      navigate("/dashboard");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Registration Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-5">

      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/70 backdrop-blur-xl p-8">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white">
            Create Account
          </h1>

          <p className="text-slate-400 mt-3">
            Start your AI Interview Journey
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Name */}

          <div>
            <label className="text-slate-300 text-sm mb-2 block">
              Full Name
            </label>

            <div className="relative">
              <FiUser className="absolute left-4 top-4 text-slate-500" />

              <input
                {...register("name", {
                  required: "Name is required",
                })}
                placeholder="John Doe"
                className="w-full rounded-xl bg-slate-800 border border-slate-700 pl-12 pr-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <p className="text-red-400 text-sm mt-1">
              {errors.name?.message}
            </p>
          </div>

          {/* Email */}

          <div>
            <label className="text-slate-300 text-sm mb-2 block">
              Email
            </label>

            <div className="relative">
              <FiMail className="absolute left-4 top-4 text-slate-500" />

              <input
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Invalid email address",
                  },
                })}
                placeholder="john@gmail.com"
                className="w-full rounded-xl bg-slate-800 border border-slate-700 pl-12 pr-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <p className="text-red-400 text-sm mt-1">
              {errors.email?.message}
            </p>
          </div>

          {/* Password */}

          <div>
            <label className="text-slate-300 text-sm mb-2 block">
              Password
            </label>

            <div className="relative">
              <FiLock className="absolute left-4 top-4 text-slate-500" />

              <input
                type={showPassword ? "text" : "password"}
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Minimum 6 characters",
                  },
                })}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 pl-12 pr-12 py-3 text-white outline-none focus:border-blue-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-4 text-slate-400"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <p className="text-red-400 text-sm mt-1">
              {errors.password?.message}
            </p>
          </div>

          {/* Confirm Password */}

          <div>
            <label className="text-slate-300 text-sm mb-2 block">
              Confirm Password
            </label>

            <div className="relative">
              <FiLock className="absolute left-4 top-4 text-slate-500" />

              <input
                type={showConfirm ? "text" : "password"}
                {...register("confirmPassword", {
                  required: "Confirm your password",
                  validate: (value) =>
                    value === password || "Passwords do not match",
                })}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 pl-12 pr-12 py-3 text-white outline-none focus:border-blue-500"
              />

              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-4 text-slate-400"
              >
                {showConfirm ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <p className="text-red-400 text-sm mt-1">
              {errors.confirmPassword?.message}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl py-3 font-semibold text-white transition ${
              loading
                ? "bg-slate-700 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-slate-400 mt-8">
          Already have an account?

          <Link
            to="/login"
            className="text-blue-400 ml-2 hover:underline"
          >
            Login
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Register;