import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { createPortal } from "react-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

type RoleKey = "Author" | "Editor" | "Subscriber" | "Administrator";
const ROLE_KEYS: RoleKey[] = ["Author", "Editor", "Subscriber", "Administrator"];
const ROLE_NAME_TO_ID: Record<RoleKey, number> = {
  Author: 1,
  Editor: 2,
  Subscriber: 3,
  Administrator: 4,
};

type Role = { id?: number; name: string };
interface User {
  id: number;
  full_name: string;
  email: string;
  roles: Role[];
  photoUrl?: string;
  photo_url?: string;
}

type EditUserModalProps = {
  user: User;
  onClose: () => void;
  onSaved: () => void;
};

const EditUserModal: React.FC<EditUserModalProps> = ({ user, onClose, onSaved }) => {
  const [name, setName] = useState(user.full_name || "");
  const [roleIds, setRoleIds] = useState<number[]>(
    (user.roles || [])
      .map((r) => r?.name)
      .filter((n): n is RoleKey => !!n && (ROLE_KEYS as string[]).includes(n))
      .map((n) => ROLE_NAME_TO_ID[n as RoleKey])
  );
  const [saving, setSaving] = useState(false);

  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 10);
    return () => clearTimeout(t);
  }, []);

  const toggleRole = (id: number) => {
    setRoleIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      next.sort((a, b) => a - b);
      return next;
    });
  };

  const onSave = async () => {
    if (!name.trim()) return toast.error("Name is required.");
    if (roleIds.length === 0) return toast.error("Select at least one role.");

    try {
      setSaving(true);
      await axios.put(
        `${API_BASE_URL}/api/users/${user.id}`,
        { full_name: name.trim(), roles: roleIds },
        { headers: { Accept: "application/json" } }
      );
      toast.success("User updated.");
      setOpen(false);
      setTimeout(onSaved, 200);
    } catch (e: any) {
      console.log(e);
      toast.error("Failed to update user.");
      setSaving(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(onClose, 200);
  };

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div
        className={`absolute inset-0 bg-black/50 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={handleClose}
      />

      <div className="absolute inset-0 grid place-items-center p-4">
        <div
          className={`glass w-full max-w-lg rounded-2xl p-6 shadow-2xl transition-all duration-200
                      ${open ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95"}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
        >
          <div className="flex items-start justify-between mb-4">
            <h4 id="edit-user-title" className="text-lg font-semibold">Edit User</h4>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg px-2 py-1 hover:bg-slate-200 transition"
              aria-label="Close"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="name">Full Name</label>
              <input
                id="name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
              />
            </div>

            <div>
              <span className="label">Roles</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {ROLE_KEYS.map((rk) => {
                  const id = ROLE_NAME_TO_ID[rk];
                  const active = roleIds.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleRole(id)}
                      className={`role-btn ${active ? "role-btn-active" : ""}`}
                      aria-pressed={active}
                    >
                      <span
                        className={`checkbox ${active ? "bg-white border-white text-blue-600" : "bg-white/80 border-slate-300"}`}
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
                      <span className="text-sm font-medium">{rk}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl px-4 py-2 border bg-white/80 hover:bg-white transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="btn-ripple rounded-xl px-5 py-2 bg-blue-600 text-white hover:scale-[1.03] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default EditUserModal;
