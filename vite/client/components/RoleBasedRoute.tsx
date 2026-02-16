import { Navigate, Outlet } from "react-router-dom";
import { getToken } from "../utils/auth";
import { decodeToken } from "../utils/auth";

interface RoleBasedRouteProps {
  allowedRoles: string[];
}

export default function RoleBasedRoute({ allowedRoles }: RoleBasedRouteProps) {
  const token = getToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = decodeToken(token);
    if (!decoded || !allowedRoles.includes(decoded.role)) {
      return <Navigate to="/" replace />;
    }
  } catch {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
