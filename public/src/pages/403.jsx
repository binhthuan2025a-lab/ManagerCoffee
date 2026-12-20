import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/auth/AuthContext";

function getRoleHomePath(role) {
  const normalized = String(role || "").trim().toUpperCase();
  if (normalized === "NV") return "/nv";
  if (normalized === "admin") return "/admin";
  return "/";
}

export default function ForbiddenPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const currentRole = user.data.role || "Chưa xác định";
  const homePath = getRoleHomePath(user.data.role);

  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        {/* Biểu tượng cảnh báo 403 */}
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <svg
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m0 3.75h.008v.008H12v-.008zm9.303-2.25a9.75 9.75 0 1 1-18.606 0 9.75 9.75 0 0 1 18.606 0Z"
            />
          </svg>
        </div>

        <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold tracking-wide text-amber-700 border border-amber-200">
          403 · SAI VAI TRÒ TRUY CẬP
        </span>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Bạn không có quyền vào khu vực này
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Tài khoản hiện tại có vai trò{" "}
          <span className="font-semibold text-slate-800">{currentRole}</span>,
          không được phép truy cập trang này.
        </p>

        {/* Nhóm nút hành động */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => navigate(homePath, { replace: true })}
            className="w-full sm:w-auto rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition cursor-pointer"
          >
            Về trang đúng vai trò
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            Quay lại trang trước
          </button>
        </div>
      </div>
    </div>
  );
}