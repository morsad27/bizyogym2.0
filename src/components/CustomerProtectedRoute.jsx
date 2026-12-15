
import { Navigate, Outlet } from "react-router-dom";
import { useCustomerAuth } from "../context/CustomerAuthContext";

function CustomerProtectedRoute() {
  const {
    customer,
    customerProfile,
    loading,
  } = useCustomerAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        Loading customer account...
      </div>
    );
  }

  if (!customer || !customerProfile) {
    return <Navigate to="/customer/login" replace />;
  }

  return <Outlet />;
}

export default CustomerProtectedRoute;
