import { Navigate } from "react-router-dom";

interface Props {
  children: React.ReactNode;
}

export default function AdminRoute({ children }: Props) {

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  if (user.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}