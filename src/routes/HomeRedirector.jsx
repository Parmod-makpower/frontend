// src/pages/HomeRedirector.jsx
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

export default function HomeRedirector() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.role?.toLowerCase();

  if (role === "admin") { return <Navigate to="/dashboard" replace />; }
  else if (role === "crm") { return <Navigate to="/dashboard" replace />; }
  else if (role === "ss") { return <Navigate to="/home" replace />; }
  else if (role === "ds") { return <Navigate to="/home" replace />; }
  else if (role === "asm") { return <Navigate to="/home" replace />; }
  else if (role === "ac") { return <Navigate to="/documents" replace />; }
  else if (role === "rw") { return <Navigate to="/documents" replace />; }
  else if (role === "rej") { return <Navigate to="/documents" replace />; }
  else if (role === "dis") { return <Navigate to="/documents" replace />; }
  else if (role === "pur") { return <Navigate to="/documents" replace />; }
  else if (role === "emp") { return <Navigate to="/documents" replace />; }
  else if (role === "dlr") { return <Navigate to="/home" replace />; }
  else if (role === "hr") { return <Navigate to="/remarks" replace />; }

  else {
    return <div className="p-4 text-red-600"> (Unauthorized User)</div>;
  }
}
