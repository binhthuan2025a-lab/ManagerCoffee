import { useState, useEffect, useMemo } from 'react'
import { Trash2 } from "lucide-react"
import  axios  from "axios"
import { useNotification } from "../components/notification/notificationContext.jsx";
import { useProduct } from '../components/product/productContext.jsx';
import ProductList from "../components/product/productList"
import ProductFilter from "../components/product/productFilter.jsx";
import { useAuth } from '../components/auth/AuthContext.jsx';

export default function MainPage(){

    const {totalProduct, totalPrice, cart, setCart, loadProducts } = useProduct()
    const [ searchTerm, setSearchTerm ] = useState("")
    const [dataFilter, setDataFilter ] = useState({})
    const { showNotification } = useNotification();
    const { user } = useAuth()
  
    const handleFilter = (data) => {
        loadProducts(1, data.keySearch, data.categories)
        setDataFilter(data)
    };

    const createOrder = async (data) => {
        let userID = 0
        if (data.length > 0) {
            if (user){
                userID = user.data.id
            } 
           
            const bodyData = {
                order: [totalPrice, userID, "pending"],
                order_detail: []
            }
       
            data.map((item) => {
                bodyData.order_detail.push({
                    product_id: item.product_id,
                    quantity: item.quantity,
                    unit_price: item.price,
                    note: ""
                })
            })
        
            axios.post("http://localhost:3000/api/v1/orders", bodyData)
            .then(response => {
                showNotification(response.data.message, "success")
            })
            .catch(error => {
                console.error("Lỗi khi gọi API:", error);
            })

        } else {
            showNotification("Không có sản phẩm", "warning")
        }
    }


    const upQuantity = (product) => {
        setCart((prevCart) =>{
            return prevCart.map((item) =>{
                if (item.product_id === product.product_id){
                    return {
                        ...item,
                        quantity: product.quantity + 1
                    }
                }
                return item
            })
        })
    }

    const downQuantity = (product) => {
        setCart((prevCart) => {
            return prevCart.map((item) => {
                if (item.product_id === product.product_id) {
                    return {
                        ...item,
                        quantity: Math.max(0, item.quantity - 1)
                    };
                }

                return item;
            });
        });
    };
    const deleteProduct = (product) => {
        setCart((prevCart) => {
            return prevCart.filter(item => item.product_id !== product.product_id)
            
        })
    }




    return (
        <div className=" h-screen overflow-hidden p-4 sm:p-6 md:p-8">
            <div className=" max-w-9xl w-full mx-auto
                h-full min-h-0
                grid grid-cols-1 lg:grid-cols-12 gap-4">
                
                <ProductList dataFilter={dataFilter}/>
                
                <div className="lg:col-span-3 h-full flex flex-col gap-6">
                    <ProductFilter onFilter={handleFilter}></ProductFilter>
                    <div className="bg-white h-[485px] rounded-2xl overflow-hidden p-6 shadow-sm border border-slate-200 flex flex-col">
                        <div className='flex justify-center items-center '>   
                            <h2>Giỏ hàng</h2> 
                        </div>
                        <div className='mt-4 grid grid-cols-[9fr_3fr] gap-3'>
                            <div>
                                Tổng tiền: {totalPrice.toLocaleString("vi-VN")} VNĐ 
                            </div>
                            <div>
                                Tổng : {totalProduct}
                            </div>
                        </div>
                        <div className='w-full h-[400px] overflow-y-auto scrollbar-hide'>
                            {cart.map((item) => (
                                <div key={item.id} className=" mt-4 flex-col ">
                                    <div className=''> 
                                        <p>{item.product_name}</p> 
                                    </div>
                                    <div className='w-100 border-t border-slate-100 flex gap-25'>
                                        <div>
                                            <p> {item.price.toLocaleString()} VNĐ</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="w-8 h-8 border border-gray-300 hover:bg-gray-100" onClick={() => downQuantity(item)}>
                                                -
                                            </button>

                                            <span className="font-semibold">{item.quantity}</span>

                                            <button className="w-8 h-8 bg-blue-600 text-white hover:bg-blue-700" onClick={() => upQuantity(item)}>
                                                +
                                            </button>
                                            <button className="flex w-10 bg-red-500 items-center justify-center gap-2 
                                            hover:bg-red-600 h-8 bg-blue-600 text-white hover:bg-blue-700
                                            " onClick={() => deleteProduct(item)}>
                                                <Trash2 size={18} />
                                            </button>
                                            </div>
                                        </div>
                                </div>
                            ))}
                        </div>
                        <div className='w-full mt-4 flex gap-6'>
                            <button onClick={() => createOrder(cart)} className='px-4 w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 
                            text-white text-sm font-semibold transition'>Thanh Toan Don Hang</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}