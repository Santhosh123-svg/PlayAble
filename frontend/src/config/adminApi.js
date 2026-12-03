const ADMIN_API_BASE_URL = (
  import.meta.env.VITE_ADMIN_API_BASE_URL || "http://localhost:5000"
).replace(/\/$/, "");

export default ADMIN_API_BASE_URL;
