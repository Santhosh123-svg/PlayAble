import { useState } from "react";
import { UserCircle, ChevronDown, LogOut, X } from "lucide-react";

export default function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(!open)}
        style={styles.profileButton}
      >
        <UserCircle size={21} />
        <span>Profile</span>
        <ChevronDown size={16} />
      </button>

      {open && (
        <div style={styles.popup}>
          <button
            onClick={() => setOpen(false)}
            style={styles.close}
          >
            <X size={17} />
          </button>

          <div style={styles.avatar}>
            <UserCircle size={35} />
          </div>

          <h3>{user?.name || "User"}</h3>
          <p>{user?.email || "Email not available"}</p>

          <span style={styles.role}>
            {user?.role || "User"}
          </span>

          <button onClick={onLogout} style={styles.logout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  profileButton: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#fff",
    color: "#14294B",
    border: "1px solid #e5e7eb",
    padding: "10px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 600,
  },
  popup: {
    position: "absolute",
    right: 0,
    top: 48,
    width: 260,
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 20,
    zIndex: 20,
    boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
    textAlign: "center",
  },
  close: {
    position: "absolute",
    right: 10,
    top: 10,
    border: 0,
    background: "transparent",
    cursor: "pointer",
  },
  avatar: {
    color: "#14294B",
    marginTop: 8,
  },
  role: {
    display: "inline-block",
    background: "#fff3b0",
    color: "#14294B",
    borderRadius: 20,
    padding: "5px 14px",
    fontSize: 12,
    textTransform: "capitalize",
  },
  logout: {
    width: "100%",
    marginTop: 18,
    padding: 11,
    border: 0,
    borderRadius: 9,
    background: "#14294B",
    color: "#fff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
  },
};