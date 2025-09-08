import React, { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function UserForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<number[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const [touched, setTouched] = useState<{
    fullName: boolean;
    email: boolean;
    roles: boolean;
  }>({
    fullName: false,
    email: false,
    roles: false,
  });
  const [submitted, setSubmitted] = useState(false);

  const errors: Record<keyof typeof touched, string | undefined> = {
    fullName: !fullName.trim() ? "Name is required." : undefined,
    email: !email.trim()
      ? "Email is required."
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? undefined
      : "Email format is invalid.",
    roles: roles.length === 0 ? "Select at least one role." : undefined,
  };

  const showError = (key: keyof typeof touched) =>
    (submitted || touched[key]) && !!errors[key];

  const toggleRole = (roleId: number) => {
    setRoles((prev) => {
      const next = prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId];
      next.sort((a, b) => a - b);
      return next;
    });
    setTouched((t) => ({ ...t, roles: true }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (errors.fullName || errors.email || errors.roles) {
      toast.error("Please fix validation errors.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await axios.post(`${API_BASE_URL}/api/users`, {
        full_name: fullName,
        email,
        roles,
      });
      console.log("result-----\n", result)
      toast.success("User registered successfully.");
      setFullName("");
      setEmail("");
      setRoles([]);
      setTouched({ fullName: false, email: false, roles: false });
      setSubmitted(false);
      navigate("/users");
    } catch (e: any) {
      const error_message = e?.response?.data?.errors?.email[0];
      toast.error(`Failed to register user.\n${error_message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid place-items-center px-4 py-10">
      <div className="mx-auto w-full max-w-xl p-6 glass">
        <h1 className="text-2xl font-semibold">Add New User</h1>
        <p className="mt-1 text-sm text-slate-600">
          Fill in the details below.
        </p>

        <form className="mt-6 space-y-5" onSubmit={onSubmit} noValidate>
          <div>
            <label htmlFor="fullName" className="label">
              Full Name
            </label>
            <input
              id="fullName"
              className={`input ${
                showError("fullName")
                  ? "border-red-500 ring-red-200 focus:border-red-500"
                  : ""
              }`}
              placeholder="e.g. Jane Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
            />
            {showError("fullName") && (
              <p className="error-text">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              className={`input ${
                showError("email")
                  ? "border-red-500 ring-red-200 focus:border-red-500"
                  : ""
              }`}
              placeholder="e.g. jane@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            />
            {showError("email") && <p className="error-text">{errors.email}</p>}
          </div>

          <div>
            <span className="label">Roles</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {["Author", "Editor", "Subscriber", "Administrator"].map(
                (label, idx) => {
                  const id = idx + 1;
                  const active = roles.includes(id);
                  return (
                    <button
                      type="button"
                      key={id}
                      onClick={() => toggleRole(id)}
                      className={`role-btn ${active ? "role-btn-active" : ""}`}
                      aria-pressed={active}
                      onBlur={() => setTouched((t) => ({ ...t, roles: true }))}
                    >
                      <span
                        className={`checkbox ${
                          active
                            ? "bg-white border-white text-blue-600"
                            : "bg-white/80 border-slate-300"
                        }`}
                        aria-hidden="true"
                      >
                        {active && (
                          <svg viewBox="0 0 24 24" className="h-4 w-4">
                            <path
                              d="M20 6L9 17l-5-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                      <span className="text-sm font-medium">{label}</span>
                    </button>
                  );
                }
              )}
            </div>

            {showError("roles") && <p className="error-text">{errors.roles}</p>}
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="submit"
              disabled={submitting}
              className="btn-ripple inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-white shadow-lg transition
               hover:scale-[1.03] active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Add User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
