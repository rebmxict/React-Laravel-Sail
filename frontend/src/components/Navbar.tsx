import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-10 bg-white/60 backdrop-blur border-b border-white/50">
      <div className="mx-auto max-w-5xl px-4 h-12 flex items-stretch gap-4">
        <span className="self-center font-semibold">🧩 User Admin</span>

        <div className="ml-auto flex items-stretch">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-4 h-full inline-flex items-center text-sm transition-colors
               hover:bg-slate-900/5 hover:text-slate-900
               ${isActive ? "text-slate-900 font-medium" : "text-slate-700"}`
            }
          >
            Add User
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive }) =>
              `px-4 h-full inline-flex items-center text-sm transition-colors
               hover:bg-slate-900/5 hover:text-slate-900
               ${isActive ? "text-slate-900 font-medium" : "text-slate-700"}`
            }
          >
            Users
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
