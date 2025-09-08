import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import UserCard from "./UserCard";
import EditUserModal from "./EditUserModal";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

type RoleKey = "Author" | "Editor" | "Subscriber" | "Administrator";
const ROLE_KEYS: RoleKey[] = ["Author", "Editor", "Subscriber", "Administrator"];

type Role = { id?: number; name: string };
interface User {
  id: number;
  full_name: string;
  email: string;
  roles: Role[];
  photoUrl?: string;
  photo_url?: string;
}

const UserList: React.FC = () => {
  const [usersByRole, setUsersByRole] = useState<Record<RoleKey, User[]>>({
    Author: [],
    Editor: [],
    Subscriber: [],
    Administrator: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const normalizeUsers = (data: any): User[] => {
    let raw: User[] = [];
    if (Array.isArray(data)) raw = data as User[];
    else if (data && typeof data === "object") {
      for (const key of Object.keys(data)) if (Array.isArray(data[key])) raw = raw.concat(data[key]);
    }
    const map = new Map<number, User>();
    for (const user of raw) {
      const ex = map.get(user.id);
      if (!ex) map.set(user.id, user);
      else {
        const have = new Set((ex.roles || []).map((r) => r?.name));
        for (const r of user.roles || []) if (r?.name && !have.has(r.name)) ex.roles.push(r);
      }
    }
    return Array.from(map.values());
  };

  const groupByRole = (users: User[]): Record<RoleKey, User[]> => {
    const next: Record<RoleKey, User[]> = { Author: [], Editor: [], Subscriber: [], Administrator: [] };
    for (const u of users) {
      const names = (u.roles || []).map((r) => r?.name).filter(Boolean) as string[];
      for (const rk of ROLE_KEYS) if (names.includes(rk)) next[rk].push(u);
    }
    return next;
  };

  const getUsers = async (signal?: AbortSignal) => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/users`, { headers: { Accept: "application/json" }, signal });
      const flat = normalizeUsers(data);
      setUsersByRole(groupByRole(flat));
    } catch (err: any) {
      if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") return;
      toast.error("Failed to fetch users.");
      setUsersByRole({ Author: [], Editor: [], Subscriber: [], Administrator: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    getUsers(controller.signal);
    return () => controller.abort();
  }, []);

  const handleSaved = async () => {
    setSelectedUser(null);
    setLoading(true);
    await getUsers();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-2xl font-bold mb-6 text-center">Users by Roles</h2>
        <div className="grid gap-6">
          {ROLE_KEYS.map((role_key) => (
            <div key={role_key} className="glass rounded-2xl p-5">
              <div className="h-6 w-40 mb-4 rounded bg-slate-200/70 animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="glass p-6 rounded-2xl">
                    <div className="h-16 w-16 rounded-full mx-auto mb-3 bg-slate-200/70 animate-pulse" />
                    <div className="h-5 w-32 mx-auto mb-2 rounded bg-slate-200/70 animate-pulse" />
                    <div className="h-4 w-48 mx-auto rounded bg-slate-200/70 animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h2 className="text-2xl font-bold mb-8 text-center">Users by Roles</h2>

      <div className="grid gap-10">
        {ROLE_KEYS.map((role_key) => {
          const users = usersByRole[role_key] || [];
          return (
            <section key={role_key}>
              <header className="flex items-center gap-3 mb-4">
                <h3 className="text-xl font-semibold">{role_key}</h3>
                <span className="rounded-full bg-slate-900 text-white text-xs px-2 py-0.5">{users.length}</span>
              </header>

              {users.length === 0 ? (
                <div className="glass p-5 rounded-2xl text-slate-600 text-center">No users in this role.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {users.map((u) => (
                    <UserCard
                      key={`${role_key}-${u.id}`}
                      name={u.full_name}
                      email={u.email}
                      photoUrl={u.photoUrl || (u as any).photo_url}
                      onClick={() => setSelectedUser(u)}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {selectedUser && (
        <EditUserModal user={selectedUser} onClose={() => setSelectedUser(null)} onSaved={handleSaved} />
      )}
    </div>
  );
};

export default UserList;
