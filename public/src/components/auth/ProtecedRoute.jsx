import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();


  // 1. Đang kiểm tra phiên đăng nhập (ví dụ vừa F5 trang) -> chờ, chưa chuyển hướng
  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 gap-3">
        <div
          className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-blue-600 animate-spin"
          role="status"
          aria-label="Đang tải"
        />
        <p className="text-sm font-medium text-slate-600">Loading...</p>
      </div>
    );
  }


  // 2. Chưa đăng nhập -> đẩy về trang /login và lưu lại trang họ đang muốn vào
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  // 3. Đã đăng nhập nhưng không đúng vai trò (ví dụ nhân viên vào /admin)
  if (allowedRoles && !allowedRoles.includes(user.data.role)) {
    return <Navigate to="/403" replace />;
  }
  // 4. Đủ điều kiện -> cho phép render các <Route> con bên trong
  return <Outlet />;
}