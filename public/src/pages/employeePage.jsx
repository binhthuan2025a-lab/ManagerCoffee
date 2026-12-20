import axios from "axios";
import { useMemo, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../components/auth/AuthContext"
import { useProduct } from "../components/product/productContext";
import { useNotification } from "../components/notification/notificationContext";
import MainPage from "./mainPage"

const getOrder = async () => {
  try {
      const getOrders = await axios.get("http://localhost:3000/api/v1/orders", {withCredentials: true})
      const dataOrders = getOrders.data.data

      if (Array.isArray(dataOrders)) {
        return dataOrders
      }
      
      return []
  } catch (error) {
      
  }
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
          });
      }
    }

      return Array.from(map.values());
}

const useOrders = ({ pollInterval = 4000 } = {}) => {
  return useQuery({
    queryKey: ["orders"],
    queryFn: getOrder,
    staleTime: 2000,
    refetchInterval: pollInterval > 0 ? pollInterval : false, // Tự cập nhật định kỳ
    refetchIntervalInBackground: true, // Vẫn cập nhật khi tab ở nền
    refetchOnWindowFocus: true, // Tự cập nhật khi quay lại tab
  });
}




export default function EmployeePage() {

  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const {
    products,
    loading,
    loadProducts,
    getPagination,
  } = useProduct();
  const { showNotification } = useNotification()

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [productSearch, setProductSearch] = useState("");
  const [categoryProductSearch, setCategoryProductSearch] = useState([])
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [draftItems, setDraftItems] = useState([]);
  const {
    data: rawRows = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useOrders({ pollInterval: 4000 });

  const categories = [
    { id: 1, name: "Drink"},
    { id: 2, name: "Combo"},
    { id: 3, name: "Food"},
  ]
  const orders = useMemo(() => groupOrdersByOrderId(rawRows), [rawRows]);
  const selectedOrder = orders.find((o) => o.order_id === selectedOrderId) ?? null;
  const pendingCount = new Set(
    orders.filter((item) => item.status === "pending").map((item) => item.order_id)
  ).size;

  const completedCount = new Set(
    orders.filter((item) => item.status === "completed").map((item) => item.order_id)
  ).size;

  const handleSelectOrder = (order) => {
  setSelectedOrderId(order.order_id);
  setDraftItems(
      (order.items ?? []).map((item) => ({
        ...item,
        note: item.note
      }))
    );
  };

  const handleChangeItemQty = (index, delta) => {
    setDraftItems((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
    );
  };
  
// Tính lại tổng tiền từ danh sách món đang chỉnh
  const draftTotalAmount = draftItems.reduce(
    (sum, item) => sum + Number(item.unit_price ?? 0) * Number(item.quantity ?? 0),
    0
  )
  const updateOrderMutation = useMutation({
    mutationFn: async ({orderID, updateData}) => {
      await axios.patch(
        "http://localhost:3000/api/v1/orders",
        {
          orderID,
          updateData
        },
        {withCredentials: true}
      )
      return { orderID, updateData };
    },
    onSuccess: ({ orderID, updateData }) => {
      queryClient.setQueryData(["orders"], (oldRows = []) =>
        oldRows.map((row) =>
          row.order_id === orderID ? { ...row, ...updateData } : row
        )
      );
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  })



   const handleFilter = (e, categoryName) => {
        const type = e.target.type
        if(type === "text"){
            const value = e.target.value
            setProductSearch(value)
        } else if (type === "checkbox"){
            const checked = e.target.checked
            setCategoryProductSearch(prev => 
                checked
                    ? [...prev, categoryName]
                    : prev.filter(name => name !== categoryName)
            )
        }
       
    }

    const handleToggleSelectProduct = (product) => {
      setSelectedProducts((prev) => {
        const exists = prev.some((item) => item.product_id === product.product_id)
        if (exists){
          return prev.filter((item) => item.product_id !== product.product_id)
        }

        return [
          ...prev, 
          {
            product_id: product.product_id,
            product_name: product.product_name,
            category: product.category,
            unit_price: Number(product.price),
            quantity: 1,
            note: ""
          }
        ]
      })
    }

    const handleChangeQuantity = (productId, delta) => {
      setSelectedProducts((prev) =>
        prev
          .map((item) =>
            item.product_id === productId
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    };

    const handleClearSelected = () => {
      setSelectedProducts([])
    }

    const selectedSubtotal = selectedProducts.reduce(
      (sum, item) => sum + item.unit_price * item.quantity,
      0
    );

    const handleRemoveSelected = (productID) => {
      setSelectedProducts((prev) => 
        prev.filter((item) => item.product_id !== productID)
      )
    }

    const handleAddProductOrder = () => {
      if (!selectedOrder) { 
        showNotification("Vui lòng chọn đơn để thêm món", "warning")
        return 
      };

      const status = String(selectedOrder.status || "").toLowerCase();
      if (status === "completed") { 
        showNotification("Đơn hàng đã hoàn thành, không thể cập nhật món", "warning")
        return 
      };

      setDraftItems((prev) => {
        const listNewItem = selectedProducts.map((item) => (item))
        return [...prev, ...listNewItem]
      })
      showNotification("Thêm món thành công", "success")
      setIsAddProductOpen(false)

      
    }



    useEffect(() => {
      loadProducts(1, productSearch, categoryProductSearch)
    }, [productSearch, categoryProductSearch])





  


  return (
  <>
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      {/* Header đơn giản */}
      <header className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Khu vực nhân viên
          </h1>
          <p className="text-sm text-slate-500">
            Theo dõi và xử lý đơn hàng trong ca làm việc
          </p>
        </div>
      </header>

      {/* Layout 2 phần Trái - Phải */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* PHẦN BÊN TRÁI (Chiếm 8/12 cột trên màn hình lớn) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Hàng trên: 2 Card thống kê */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Card 1: Đơn hàng còn chờ */}
            <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Đơn hàng còn chờ
                  </p>
                  <p className="mt-2 text-3xl font-bold text-amber-600">
                    {pendingCount}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z"
                    />
                  </svg>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Cần pha chế và bàn giao cho khách
              </p>
            </div>

            {/* Card 2: Đơn hàng đã hoàn thành */}
            <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Đơn hàng đã hoàn thành
                  </p>
                  <p className="mt-2 text-3xl font-bold text-emerald-600">
                    {completedCount}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m4.5 12.75 6 6 9-13.5"
                    />
                  </svg>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Đã giao thành công trong ca hiện tại
              </p>
            </div>
          </div>

          {/* Hàng dưới: Bảng danh sách đơn hàng */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-800">
                Danh sách đơn hàng
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Tổng: {orders.length} đơn
              </span>
            </div>

            {/* Cố định chiều cao (h-[420px] hoặc max-h-[420px]) + scroll dọc & ngang */}
            <div className="h-[550px] overflow-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 shadow-[inset_0_-1px_0_rgb(226_232_240)]">
                  <tr>
                    <th className="px-5 py-3.5">Mã đơn</th>
                    <th className="px-5 py-3.5">NV phụ trách</th>
                    <th className="px-5 py-3.5">Món đặt</th>
                    <th className="px-5 py-3.5">Tổng đơn</th>
                    <th className="px-5 py-3.5">Trạng thái</th>
                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  
                  {orders.map((order) => (
                    <tr
                      key={order.order_id}
                      className="transition hover:bg-slate-50/80"
                      onClick={() => handleSelectOrder(order)}
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        #{order.order_id}
                        <span className="block text-xs font-normal text-slate-400">
                          {order.created_at}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                        
                        {order.full_name || "Online"}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {order.items.length > 0
                          ? order.items
                              .map((item) => `${item.quantity}x ${item.product_name}`)
                              .join(", ")
                          : "Không có món"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                        {order.total_amount.toLocaleString("vi-VN")}đ
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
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
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        {order.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => {
                              const orderID = order.order_id;
                              updateOrderMutation.mutate({
                                orderID: orderID,
                                updateData: { status: "completed" },
                              });
                            }}
                            className="cursor-pointer rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                          >
                            Hoàn thành
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Đã xong</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* PHẦN BÊN PHẢI (Chiếm 4/12 cột) */}
        <aside className="flex flex-col gap-6 lg:col-span-4">
          {/* 1 & 2. Khung trên: hiển thị username + các button chức năng */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            {/* Khung hiển thị username đăng nhập */}
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <div className="flex items-center justify-between gap-3">
                   <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {user.data.full_name}
                  </p>
                  <button
                    type="button"
                    className="cursor-pointer rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100"
                    onClick={() => logout()}
                  >
                    Đăng xuất
                  </button>

                </div>
              </div>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                Đang trực
              </span>
             
            </div>

            {/* Khung chứa các button chức năng */}
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <p className="mb-2.5 text-xs font-medium text-slate-500">
                Chức năng nhanh
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Làm mới đơn
                </button>
                <button
                  type="button"
                  onClick={() => setIsOrderModalOpen(true)}
                  className="cursor-pointer rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                >
                  Tạo đơn mới
                </button>
                 <button
                    type="button"
                    onClick={() => setIsAddProductOpen(true)}
                    className="cursor-pointer rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
                  >
                    + Thêm món vào đơn 
                  </button>
              </div>
            </div>
          </div>

          <div className="min-h-[260px] flex-1 rounded-xl border-2 border-slate-200 bg-white/60 p-5">
              {/* 3. Khung dưới: Chi tiết đơn hàng & điều chỉnh số lượng */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {selectedOrder
                      ? `Chi tiết đơn #${selectedOrder.order_id}`
                      : "Chi tiết đơn hàng"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedOrder
                      ? `NV #${selectedOrder.employee_id} • ${selectedOrder.created_at}`
                      : "Chọn một đơn hàng bên trái để xem"}
                  </p>
                </div>
                 
                {selectedOrder && (
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                      selectedOrder.status === "pending"
                        ? "bg-amber-50 text-amber-700 ring-amber-200"
                        : "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    }`}
                  >
                    {selectedOrder.status === "pending" ? "Đang chờ" : "Hoàn thành"}
                  </span>
                )}
              </div>

              {!selectedOrder ? (
                <div className="flex min-h-[240px] flex-1 items-center justify-center text-center">
                  <p className="text-sm text-slate-400">
                    Bấm vào một đơn hàng trong bảng để xem ghi chú và chỉnh sửa số lượng
                  </p>
                </div>
              ) : (
                <>
                  {/* Danh sách món có ghi chú + nút tăng/giảm */}
                  <div className="my-4 max-h-[300px] flex-1 space-y-3 overflow-y-auto pr-1">
                    {draftItems.length === 0 ? (
                      <p className="py-8 text-center text-xs text-slate-400">
                        Đơn hàng không còn món nào
                      </p>
                    ) : (
                      draftItems.map((item, index) => (
                        <div
                          key={item.order_detail_id ?? `${item.product_name}-${index}`}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {item.product_name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                Đơn giá: {Number(item.unit_price ?? 0).toLocaleString("vi-VN")}đ
                              </p>
                            </div>

                            <span className="text-sm font-semibold text-slate-800">
                              {(
                                Number(item.unit_price ?? 0) * Number(item.quantity ?? 0)
                              ).toLocaleString("vi-VN")}
                              đ
                            </span>
                          </div>

                          {/* Ghi chú sản phẩm */}
                          <div className="mt-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600">
                            <span className="font-medium text-slate-500">Ghi chú: </span>
                            {item.note?.trim() ? (
                              <span>{item.note}</span>
                            ) : (
                              <span className="italic text-slate-400">Không có ghi chú</span>
                            )}
                          </div>

                          {/* Bộ nút tăng / giảm số lượng */}
                          <div className="mt-2.5 flex items-center justify-between">
                            <span className="text-xs text-slate-500">Số lượng</span>
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={selectedOrder.status !== "pending"}
                                onClick={() => handleChangeItemQty(index, -1)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                -
                              </button>
                              <span className="min-w-[24px] text-center text-sm font-semibold text-slate-900">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={selectedOrder.status !== "pending"}
                                onClick={() => handleChangeItemQty(index, 1)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Tổng tiền & Nút cập nhật đơn hàng */}
                  <div className="border-t border-slate-200 pt-3.5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-600">
                        Tổng tạm tính
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        {draftTotalAmount.toLocaleString("vi-VN")}đ
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={
                        selectedOrder.status !== "pending" ||
                        draftItems.length === 0 ||
                        updateOrderMutation.isPending
                      }
                      onClick={() =>
                        updateOrderMutation.mutate({
                          orderID: selectedOrder.order_id,
                          updateData: {
                            total_amount: draftTotalAmount,
                            order_detail_items: draftItems,
                          },
                        })
                      }
                      className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      {updateOrderMutation.isPending
                        ? "Đang cập nhật..."
                        : "Cập nhật đơn hàng"}
                    </button>
                  </div>
                </>
              )}
          </div>
        </aside>
      </div>
    </div>
    {isOrderModalOpen && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
        onClick={() => setIsOrderModalOpen(false)}
      >
        <div
          className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header popup */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Danh sách sản phẩm
              </h3>
              <p className="text-xs text-slate-500">
                Chọn sản phẩm để tạo đơn mới cho khách
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOrderModalOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Đóng
            </button>
          </div>

          {/* Nội dung trang sản phẩm (scroll nếu nhiều món) */}
          <div className="flex-1 overflow-y-auto p-6">
            <MainPage />
          </div>

          {/* Footer popup */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
            <button
              type="button"
              onClick={() => setIsOrderModalOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    )}
    {isAddProductOpen && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            {/* Header popup */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  Chọn sản phẩm thêm vào đơn
                </h3>
                <p className="text-xs text-slate-500">
                  Tìm kiếm, lọc theo nhóm món và chọn số lượng trước khi thêm
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddProductOpen(false)}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-sm text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Khu vực tìm kiếm + checkbox lọc mục (drink, combo, eat) */}
            <div className="space-y-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
              <input
                type="text"
                value={productSearch}
                placeholder="Tìm theo tên món..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-amber-500"
                onChange={handleFilter}
              />

              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs font-medium text-slate-500">Danh mục:</span>
                {categories.map(category => (
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-amber-400">
                    <input
                      type="checkbox"
                      onChange={(e) => handleFilter(e, category.name)}
                      className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-amber-600"
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
                {/* Danh sách sản phẩm mẫu */}
              <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto px-5 py-4 md:col-span-8 ">
                
                {products.data.map((product) => (
                  <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                          {product.category}
                        </span>
                        <p className="mt-1 font-medium text-slate-800">{product.product_name}</p>
                        <p className="text-sm font-semibold text-amber-700">{Number(product.price).toLocaleString("vi-VN")}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleSelectProduct(product)}
                        className="cursor-pointer rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                      >
                        + Chọn
                      </button>
                    </div>
                  </div>
                ))}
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

              <div className="flex flex-col border-b border-slate-200 bg-slate-50/70 md:col-span-4 md:border-b-0 md:border-r">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                  <h4 className="text-sm font-semibold text-slate-800">
                    Món đã chọn (2)
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleClearSelected()}
                    className="cursor-pointer text-xs font-medium text-rose-600 hover:underline"
                  >
                    Xóa tất cả
                  </button>
                </div>
                {/* Danh sách món đã chọn có thể cuộn */}
                <div className="flex-1 space-y-2.5 overflow-y-auto p-3">

                  {selectedProducts.map((selectProduct) => (
                     <div className="rounded-xl border border-amber-500 bg-amber-50/40 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                          {selectProduct.category}
                        </span>
                        <p className="mt-1 font-medium text-slate-800">
                          {selectProduct.name}
                        </p>
                        <p className="text-sm font-semibold text-amber-700">{selectProduct.unit_price.toLocaleString("vi-VN")}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSelected(selectProduct.product_id)}
                        className="cursor-pointer rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-200"
                      >
                        Bỏ chọn
                      </button>
                    </div>

                    <div className="mt-3 space-y-2 border-t border-amber-200 pt-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-600">Số lượng</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleChangeQuantity(selectProduct.product_id, -1)}
                            className="h-7 w-7 cursor-pointer rounded border border-slate-300 bg-white text-sm font-bold"
                          >
                            -
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">{selectProduct.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleChangeQuantity(selectProduct.product_id, 1)}
                            className="h-7 w-7 cursor-pointer rounded border border-slate-300 bg-white text-sm font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Ghi chú món..."
                        className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                  </div> 
                  ))}
                </div>

                {/* Tổng tạm tính cột trái */}
                <div className="border-t border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Tạm tính thêm:</span>
                    <strong className="text-amber-700">{selectedSubtotal.toLocaleString("vi-VN")}</strong>
                  </div>
                </div>
              </div>


            </div>

        
            {/* Footer popup */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {handleAddProductOrder()}}
                  className="cursor-pointer rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
                >
                  Xác nhận thêm
                </button>
              </div>
            </div>
          </div>
        </div>
    )}
    
  </>
  );
}