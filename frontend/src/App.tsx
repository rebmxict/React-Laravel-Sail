import "./index.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import UserForm from "./components/UserForm";
import UserList from "./components/UserList";
import Navbar from "./components/Navbar";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen relative overflow-hidden bg-surface">
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-30 mix-blend-overlay" />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 2300,
            style: {
              borderRadius: "12px",
              padding: "10px 12px",
              background: "rgba(255,255,255,0.8)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.6)",
            },
            success: { iconTheme: { primary: "#10b981", secondary: "white" } },
            error: { iconTheme: { primary: "#ef4444", secondary: "white" } },
          }}
        />

        <Navbar />

        <Routes>
          <Route path="/" element={<UserForm />} />
          <Route path="/users" element={<UserList />} />
        </Routes>
      </div>
    </Router>
  );
}
