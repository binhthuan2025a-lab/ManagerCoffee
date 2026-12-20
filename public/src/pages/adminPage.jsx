import { useAuth } from "../components/auth/AuthContext"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useEffect, useState } from "react";
import { useProduct } from "../components/product/productContext";
import { useNotification } from "../components/notification/notificationContext"
import axios from "axios"
const getOrder = async () => {
  try {
      const getOrders = await axios.get("http://localhost:3000/api/v1/orders", {withCredentials: true})
      const dataOrders = getOrders.data.data
      if (Array.isArray(dataOrders)) {
        return dataOrders
      }
      
      return []
  } catch (error) {
    console.log(error)
      
  }
}

const getUser = async () => {
    try {
        const getUsers = await axios.get("http://localhost:3000/api/v1/auth/users", {withCredentials: true})
        const dataUsers = getUsers.data.data
        if (Array.isArray(dataUsers)) {
            return dataUsers
        }

        return []
    } catch (error) {
        console.log(error)
    }
}


const useOrders = ({ pollInterval = 4000 } = {}) => {
  return useQuery({
    queryKey: ["orders", "admin"],
    queryFn: getOrder,
    staleTime: 2000,
    refetchInterval: pollInterval > 0 ? pollInterval : false, // Tự cập nhật định kỳ
    refetchIntervalInBackground: true, // Vẫn cập nhật khi tab ở nền
    refetchOnWindowFocus: true, // Tự cập nhật khi quay lại tab
  });
}

const useUsers = ({ pollInterval = 4000 } = {}) => {
  return useQuery({
    queryKey: ["users", "admin"],
    queryFn: getUser,
    staleTime: 2000,
    refetchInterval: pollInterval > 0 ? pollInterval : false, // Tự cập nhật định kỳ
    refetchIntervalInBackground: true, // Vẫn cập nhật khi tab ở nền
    refetchOnWindowFocus: true, // Tự cập nhật khi quay lại tab
  });
}



const groupOrdersByOrderId = (rows = []) => {
  const map = new Map();

  for (const row of rows) {
      if (!map.has(row.order_id)) {
      map.set(row.order_id, {
          order_id: row.order_id,
          employee_id: row.employee_id,
          created_at: row.created_at,
          status: row.status,
          full_name: row.full_name,
          total_amount: Number(row.total_amount) || 0,
          items: [],
      });
      }

      if (row.product_name != null) {
          map.get(row.order_id).items.push({
              order_detail_id: row.order_detail_id,
              product_name: row.product_name,
              quantity: Number(row.quantity) || 0,
              unit_price: Number(row.unit_price) || 0,
              category: row.category
          });
      }
    }

      return Array.from(map.values());
}

const INITIAL_FORM = {
  name: "",
  email: "",
  password: "",
  role: "staff",
};


export default function adminPage(){

    const { user, logout } = useAuth()
    const {products, loadProducts,  getPagination } = useProduct()
    const [isOpenFormAddProduct, setOpenFormAddProduct] = useState(false)
    const [isOpenFormRegister, setOpenFormRegister] = useState(false)
    const [formatValue, setFormatValue] = useState("")
    const [productSearch, setProductSearch] = useState("");
    const [categoryProductSearch, setCategoryProductSearch] = useState([])
    const { showNotification } = useNotification()
    const {
        data: rawRows = [],
        isLoading,
        isError,
        error,
        refetch,
        isFetching,
    } = useOrders({ pollInterval: 4000 });
     const {
        data: userRows = [],
        isUserLoading,
        isUserError,
        Usererror,
        userRefetch,
        isUserFetching,
    } = useUsers({ pollInterval: 4000 });

    const [tab, setTab] = useState("products");
    const orders = useMemo(() => groupOrdersByOrderId(rawRows), [rawRows]);
    const pendingCount = new Set(
        orders.filter((item) => item.status === "pending").map((item) => item.order_id)
    ).size;

    const totalAmount = orders.reduce((sum, item) => {
        const now = new Date()
        const currentMonth = `${now.getFullYear()}-${now.getMonth() + 1}`
        if (item.status === "completed") {
            const date = new Date(item.created_at)
            if(currentMonth === `${date.getFullYear()}-${date.getMonth() + 1}`){
                sum = sum + Number(item.total_amount)
            }
        }
        return sum
       
    }, 0)

    const totalAmountCategory = useMemo(() => {
        const CATEGORIES = ["Drink", "Food", "Combo", "Accessory", "Pastry", "Bean"];
        const totals = {Drink: 0, Food: 0, Combo: 0, Accessory: 0, Pastry: 0, Bean: 0}

        for (const order of orders){
            if (order.status == "completed"){
                for (const order_detail of order.items){
                    totals[order_detail.category] = order_detail.unit_price * order_detail.quantity + totals[order_detail.category]
                }
            }
        }

        return CATEGORIES.map((name) => {
            const amount = totals[name]
            const percent = Math.round((amount / totalAmount) * 100).toFixed(0)
            return {name, percent, amount}
        })

    }, [orders])

    const TABS = useMemo(
        () => ({
            products: {
                head: ["Tên", "Danh Mục", "Giá Trị", "Trạng Thái", "Thao Tác"],
                data: products,
            },
            orders: {
                head: ["Mã Đơn", "NV Phụ Trách", "Món Đặt", "Tổng Đơn", "Trạng Thái", "Thao Tác"],
                data: orders 
            },
            users : {
                head: ["Mã Nhân Viên", "Tên Tài Khoản", "Tên nhân viên", "Chức Năng"],
                data: userRows
            }
        }),
        [products, orders, userRows]
    );


    const renderTableBody = (tab) => {
        switch (tab) {
            case "products":
                return TABS[tab].data.data.map((item) => (
                    <tr className="transition hover:bg-slate-50/80">
                        <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-slate-900">
                            {item.product_name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                            {item.category}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-800">
                            {item.price.toLocaleString("vi-Vn")} đ
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5">
                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                            Đang bán
                            </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                            <button
                            type="button"
                            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                            Sửa
                            </button>
                        </td>
                    </tr>
                ))
            case "orders": 
                return TABS[tab].data.map((order) => (
                    <tr className="transition hover:bg-slate-50/80">
                        <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-slate-900">
                            {order.order_id}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                            {order.full_name}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-slate-800">
                            {order.items.length > 0
                            ? order.items
                                .map((item) => `${item.quantity}x ${item.product_name}`)
                                .join(", ")
                            : "Không có món"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                            {order.total_amount.toLocaleString("vi-VN")} đ
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                            {order.status === "pending" ? (
                                <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                                    Đang chờ
                                </span>
                                ) : (
                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                                    Hoàn thành
                                </span>
                            )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                            <button
                            type="button"
                            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                            Sửa
                            </button>
                        </td>
                    </tr>
                ))
            case "users":
                return TABS[tab].data.map((user) => (
                    <tr className="transition hover:bg-slate-50/80">
                        <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-slate-900">
                            {user.employee_id}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                            {user.account}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                            {user.full_name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                            {user.role}
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                            <button
                            type="button"
                            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                            Sửa
                            </button>
                        </td>
                    </tr>
                ))
            
        }
    }

    const handleSubmitFormRegister = async (e) => {
        e.preventDefault();
   
        const data = Object.fromEntries(new FormData(e.currentTarget));
        
        const nextErrors = {};
        if (!data.full_name) nextErrors.fullName = "Không được để trống họ và tên.";
        if (!data.username) nextErrors.username = "Không được để trống tên tài khoản.";
        if (!data.password) nextErrors.password = "Không được để trống mật khẩu.";
        if (!data.role) nextErrors.role = "Vui lòng chọn vai trò.";

        if (Object.keys(nextErrors).length > 0) {
            showNotification("Không để trống các ô nhập", "warning")
            return;
        }

        try {
            const res = await axios.post("http://localhost:3000/api/v1/auth/register", {
            username: data.username,
            password: data.password,
            full_name: data.full_name,
            role: data.role
        }, {withCredentials: true})

        if(res.data.success){
                showNotification("Đăng ký người dùng thành ", "success")
            } else {
                showNotification("Đăng ký không thành công", "error")
            }
            
        } catch (error) {
            console.log(error)
        }
       
    };

    const handleAddProduct = async (e) => {
        e.preventDefault()
        const data = Object.fromEntries(new FormData(e.currentTarget))
        
        try {
            const res = await axios.post("http://localhost:3000/api/v1/products", {
                data: [
                    {
                        category: data.category,
                        product_name: data.product_name,
                        price: Number(data.price.replace(/\D/g, ""))
                    }
                ]
            }, {withCredentials: true})

            if(res.data.success){
                showNotification("Nhập sản phẩm thành công", "success")
            } else {
                showNotification("Nhập sản phẩm không thành công", "error")
            }

        } catch (error) {
            console.log(error)
        }
    }

    const handleFormatVND = async (e) => {
        e.preventDefault()
        const value = e.target.value.replace(/\D/g, "");
        setFormatValue(Number(value).toLocaleString("vi-VN"))
    }

    const handleFilter = (e) => {
        const type = e.target.type
        console.log(e.target.type)
        if(type === "text"){
            const value = e.target.value
            setProductSearch(value)
        } else if (type === "select-one"){
            const value = e.target.value
            console.log(value)
            setCategoryProductSearch(prev =>
                value !== "all"
                    ? [value]
                    :[]
            )
        }
       
    }
  
    useEffect(() => {
      loadProducts(1, productSearch, categoryProductSearch)
    
      
    }, [productSearch, categoryProductSearch])

    
    return (
    <>
        <div className="flex flex-col bg-slate-50 p-3 md:p-4 lg:h-screen lg:overflow-hidden">
            {/* Header gọn */}
            <header className="mb-3 flex shrink-0 items-center justify-between">
            <div>
                <h1 className="text-xl font-bold text-slate-900">
                Khu vực quản trị
                </h1>
                <p className="text-xs text-slate-500">
                Điều hành hệ thống, theo dõi hiệu suất bán hàng và đối soát đơn
                </p>
            </div>
            </header>

            {/* Layout 2 phần Trái - Phải vừa khít chiều cao màn hình */}
            <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
            {/* PHẦN BÊN TRÁI (8/12) */}
            <div className="flex min-h-0 flex-col gap-3 lg:col-span-8">
                {/* 1. Khối gộp: Tổng doanh thu + Cơ cấu bán hàng + Nhật ký gần đây */}
                <section className="grid shrink-0 grid-cols-1 gap-3 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-4 text-white shadow-sm lg:grid-cols-12">
                {/* Cột 1 (5/12): Tổng doanh thu & tiến độ */}
                <div className="flex flex-col justify-between lg:col-span-5 lg:border-r lg:border-white/10 lg:pr-4">
                    <div>
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-amber-300 ring-1 ring-inset ring-white/15">
                        Doanh thu tháng {`${new Date().getMonth() + 1}`}
                        </span>
                        <div className="flex gap-1.5">
                        <button
                            type="button"
                            className="cursor-pointer rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-white/20"
                        >
                            CSV
                        </button>
                        </div>
                    </div>

                    <p className="mt-2.5 text-[11px] text-slate-300">
                        Tổng doanh thu (đơn đã hoàn thành)
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-white">
                        {totalAmount.toLocaleString("vi-VN")}
                    </p>
                    </div>
                </div>

                {/* Cột 2 (3/12): Cơ cấu bán hàng */}
                <div className="flex flex-col justify-between lg:col-span-3 lg:border-r lg:border-white/10 lg:px-2">
                    <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-white">
                        Cơ cấu bán hàng
                    </h2>
                    </div>

                    <div className="space-y-2.5 text-[11px]">
                        
                        {totalAmountCategory.map(({name, percent, amount}) => (
                            <div key={name}>
                                <div className="mb-1 flex justify-between text-slate-200">
                                <span>{name}</span>
                                <span className="font-semibold">{percent}%</span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-white/10">
                                    <div
                                        className="h-1.5 rounded-full bg-sky-400 transition-all"
                                        style={{ width: `${Math.min(100, Math.max(0, Number(percent) || 0))}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cột 3 (4/12): Nhật ký gần đây */}
                <div className="flex flex-col justify-between lg:col-span-4 lg:pl-2">
                    <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-white">
                        Nhật ký gần đây
                    </h2>
                    <button
                        type="button"
                        className="cursor-pointer text-[11px] font-medium text-amber-300 hover:underline"
                    >
                        Tất cả
                    </button>
                    </div>

                    <ul className="space-y-1.5 text-[11px]">
                    <li className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                        <span className="truncate text-slate-100">
                        Hoàn thành đơn #17 • 19:45
                        </span>
                        <span className="ml-2 shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                        Order
                        </span>
                    </li>
                    <li className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                        <span className="truncate text-slate-100">
                        Cập nhật giá Trà đào • 18:10
                        </span>
                        <span className="ml-2 shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                        Menu
                        </span>
                    </li>
                    <li className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                        <span className="truncate text-slate-100">
                        Thêm tài khoản NV mới • 15:30
                        </span>
                        <span className="ml-2 shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                        Staff
                        </span>
                    </li>
                    </ul>
                </div>
                </section>

                {/* 2. Hàng 3 KPI nhỏ gọn */}
                <section className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                        <div>
                        <p className="text-[11px] font-medium text-slate-500">
                            Đơn đang chờ
                        </p>
                        <p className="text-xl font-bold text-amber-600">{pendingCount}</p>
                        </div>
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                        Cần xử lý
                        </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                        <div>
                        <p className="text-[11px] font-medium text-slate-500">
                            Đơn hủy / Lỗi
                        </p>
                        <p className="text-xl font-bold text-rose-600">0</p>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                        Ổn định
                        </span>
                    </div>
                    </section>

                    {/* 3. Bảng quản trị dữ liệu chiếm phần còn lại, cuộn nội bộ */}
                    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
                        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                        <button
                            type="button"
                            onClick={() => setTab("products")}
                            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold text-slate-900 ${
                                tab === "products"
                                    ? "bg-white shadow-sm"
                                    : ""
                            }`}
                        >
                            Sản phẩm
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab("orders")}
                            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold text-slate-900 ${
                                tab === "orders"
                                    ? "bg-white shadow-sm"
                                    : ""
                            }`}
                        >
                            Đơn hàng
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab("users")}
                            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold text-slate-900 ${
                                tab === "users"
                                    ? "bg-white shadow-sm"
                                    : ""
                            }`}
                        >
                            Nhân viên
                        </button>
                        </div>

                        <div className="flex items-center gap-2">
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            onChange={handleFilter}
                            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs outline-none focus:border-amber-500 focus:bg-white"
                        />
                        <select onChange={handleFilter} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 outline-none">
                            <option value="all">Tất cả</option>
                            <option>Drink</option>
                            <option>Combo</option>
                            <option>Food</option>
                            <option>Accessory</option>
                            <option>Pastry</option>
                            <option>Bean</option>
                        </select>
                        </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-auto">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead className="sticky top-0 z-10 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 shadow-[inset_0_-1px_0_rgb(226_232_240)]">
                                <tr>
                                    {TABS[tab].head.map((item) => (
                                        <th className="px-4 py-2.5">{item}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {renderTableBody(tab)} 
                            </tbody>
                        </table>
                    </div>
                </section>
                 <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                    <span className="text-xs text-slate-500">
                        Trang <strong>{products.pagination.currentPage}</strong> / <strong>{products.pagination.totalPages}</strong>
                    </span>

                    <div className="flex items-center gap-1.5">
                        <button
                        type="button"
                        onClick={() => loadProducts(products.pagination.currentPage - 1, productSearch, categoryProductSearch)}
                        className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                        >
                        Trước
                        </button>
                        {getPagination(
                        products.pagination.currentPage,
                        products.pagination.totalPages
                        ).map((page, index) => (
                            page === "..." ? (
                            <span>...</span>
                            ) : (
                                <button
                                key={page}
                                onClick={() => loadProducts(page, productSearch, categoryProductSearch)}
                                type="button"
                                className="h-7 min-w-7 cursor-pointer rounded-lg bg-amber-600 px-2 text-xs font-semibold text-white"
                                >
                                {page}
                                </button>

                            ) 
                    
                        ))}
                    

                        <button
                        type="button"
                        onClick={() => loadProducts(products.pagination.currentPage + 1, productSearch, categoryProductSearch)}
                        className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                        Sau
                        </button>
                    </div>
                </div>
            </div>

            {/* PHẦN BÊN PHẢI (4/12): Giữ nguyên */}
            <aside className="flex min-h-0 flex-col gap-4 lg:col-span-4">
                {/* Khung trên: hiển thị username + các button chức năng */}
                <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                    <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold text-slate-900">
                        {user.data.full_name}
                    </p>
                    <button
                        type="button"
                        onClick={() => logout()}
                        className="cursor-pointer rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100"
                    >
                        Đăng xuất
                    </button>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    Đang trực
                    </span>
                </div>

                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/60 p-2.5">
                    <p className="mb-2 text-xs font-medium text-slate-500">
                    Chức năng nhanh
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setOpenFormRegister(true)}
                            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                            Đăng ký nhân viên
                        </button>
                            <button
                            type="button"
                            onClick={() => setOpenFormAddProduct(true)}
                            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                            Thêm sản phẩm
                        </button>
                    </div>
                </div>
                </div>

                {/* Khung dưới: Chi tiết đơn hàng chiếm phần còn lại, cuộn nội bộ */}
                <div className="flex min-h-0 flex-1 flex-col rounded-xl border-2 border-slate-200 bg-white/60 p-4">
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200 pb-2.5">
                    <div>
                    <h3 className="text-base font-semibold text-slate-900">
                        Chi tiết đơn hàng
                    </h3>
                    <p className="text-xs text-slate-500">
                        Chọn một đơn hàng để xem
                    </p>
                    </div>
                </div>

                <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto text-center">
                    <p className="text-sm text-slate-400">
                    Bấm vào một đơn hàng để xem ghi chú và chỉnh sửa số lượng
                    </p>
                </div>
                </div>
            </aside>
            </div>
        </div>

    {isOpenFormRegister && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      {/* Khung popup */}
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">Đăng ký người dùng</h2>
            <p className="text-xs text-slate-500">
              Nhập thông tin để tạo tài khoản mới.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpenFormRegister(false)}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmitFormRegister}>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Họ và tên
            </label>
            <input
              type="text"
              name="full_name"
              placeholder="Nguyễn Văn A"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Tên tài khoản
            </label>
            <input
              type="text"
              name="username"
              placeholder="nv01"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Mật khẩu
              </label>
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Vai trò
              </label>
              <select name="role" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500">
                <option value="NV">Nhân Viên</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {/* Footer nút bấm */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpenFormRegister(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
            >
              Đăng ký
            </button>
          </div>
        </form>
      </div>
    </div>)}

    {isOpenFormAddProduct && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      {/* Khung popup */}
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">Thêm sản phẩm </h2>
            <p className="text-xs text-slate-500">
              Nhập thông tin để thêm sản phẩm
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpenFormAddProduct(false)}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form className="space-y-4" onSubmit={handleAddProduct}>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Tên sản phẩm
            </label>
            <input
              type="text"
              name="product_name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Giá sản phẩm
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={formatValue}
              onChange={handleFormatVND}
              name="price"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Danh mục
              </label>
              <select name="category" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500">
                <option value="Drink">Drink</option>
                <option value="Pastry">Pastry</option>
                <option value="Bean">Bean</option>
                <option value="Accessory"> Accessory </option>
                <option value="Combo"> Combo </option>
              </select>
            </div>
          </div>

          {/* Footer nút bấm */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpenFormAddProduct(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
            >
              Thêm sản phẩm
            </button>
          </div>
        </form>
      </div>
    </div>)}
    </>
    )
}

