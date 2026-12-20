import { useProduct } from "./productContext";
import "./product.css"
const ProductList = ({dataFilter}) => {
    const {
        products,
        loading,
        loadProducts,
        getPagination,
        addtoCard
    } = useProduct();



    return (
      
        <div className="lg:col-span-9 h-full min-h-0 flex flex-col bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">

            {/* Danh sách sản phẩm */}
            <div className="flex-1 min-h-0 overflow-y-auto p-6 scrollbar-hide">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-[320px] gap-6">
                
                    {products.data.map((product) => (
                        <div
                            key={product.product_id}
                            className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col"
                        >
                            <div className="h-[150px] shrink-0 bg-slate-100">
                                {/* Hình ảnh sản phẩm */}
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    <span className="text-xs font-medium text-blue-600">
                                        {product.category}
                                    </span>

                                    <h3 className="text-base font-bold text-slate-900 line-clamp-2">
                                        {product.product_name}
                                    </h3>
                                </div>

                                <div className="mt-4 pt-4 border-t flex items-center justify-between gap-3">
                                    <p className="text-lg font-extrabold">
                                        {Number(product.price).toLocaleString("vi-VN")} VNĐ
                                    </p>

                                    <button
                                        onClick={() => addtoCard(product)}
                                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                                    >
                                        + Thêm giỏ
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                </div>
            </div>

            {/* Pagination */}
            <div className="shrink-0 px-6 py-4 flex justify-center items-center gap-2">

                <button
                    disabled={products.pagination.currentPage === 1}
                    onClick={() => loadProducts(products.pagination.currentPage - 1, dataFilter.keySearch, dataFilter.categories)}
                    className="px-3 py-2 border rounded-lg disabled:opacity-40"
                >
                    Previous
                </button>

                {getPagination(
                    products.pagination.currentPage,
                    products.pagination.totalPages
                ).map((page, index) => (
                    page === "..." ? (
                        <span key={`dots-${index}`}>...</span>
                    ) : (
                        <button
                            key={page}
                            onClick={() => loadProducts(page, dataFilter.keySearch, dataFilter.categories)}
                            className={`px-4 py-2 rounded-lg border ${
                                products.pagination.currentPage === page
                                    ? "bg-blue-600 text-white"
                                    : "bg-white hover:bg-blue-50"
                            }`}
                        >
                            {page}
                        </button>
                    )
                ))}

                <button
                    disabled={
                        products.pagination.currentPage === products.pagination.totalPages ||
                        products.pagination.totalPages === 0
                    }
                    onClick={() => loadProducts(products.pagination.currentPage + 1, dataFilter.keySearch, dataFilter.categories)}
                    className="px-3 py-2 border rounded-lg disabled:opacity-40"
                >
                    Next
                </button>

            </div>
        </div>
    );
};

export default ProductList;