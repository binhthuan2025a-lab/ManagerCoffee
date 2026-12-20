import { useState, useEffect } from "react";
import axios from "axios";

import { ProductContext } from "./productContext";

const ProductProvider = ({children}) => {
    const [products, setProducts] = useState({
        data: [],
        pagination: {
            currentPage: 1,
            totalPages: 0
        }
    })
    const [loading, setLoading] = useState(true)
    const [cart, setCart ] = useState([])

    const loadProducts = async (page=1, keySearch=null, categories=null) => {
     
        axios.get(`http://localhost:3000/api/v1/products`,{
            params: {
                page: page,
                limit: 20,
                keySearch: keySearch,
                categories: categories
            }
        })
        .then(response => {
            const result = response.data
            if (result.success) {
                setProducts({
                    data: result.data,
                    pagination: result.pagination
                }); // Lưu dữ liệu vào state
                
            }
            setLoading(false);
        })
        .catch(error => {
            console.error("Lỗi khi gọi API:", error);
            setLoading(false);
        });
    }
    useEffect(() => {
       loadProducts(1);
    }, []);

    const getPagination = (currentPage, totalPages) => {
        
        if (totalPages <= 7) {
            return Array.from(
                { length: totalPages },
                (_, i) => i + 1
            );
        }

        if (currentPage <= 4) {
            return [1, 2, 3, 4, 5, "...", totalPages];
        }

        if (currentPage >= totalPages - 3) {
            return [
                1,
                "...",
                totalPages - 4,
                totalPages - 3,
                totalPages - 2,
                totalPages - 1,
                totalPages
            ];
        }

        return [
            1,
            "...",
            currentPage - 1,
            currentPage,
            currentPage + 1,
            "...",
            totalPages
        ];
    };

    const addtoCard = (product) => {    
        setCart((prevCart) => {
            const existingProduct = prevCart.find((item) => item.product_id === product.product_id)
   
            if(existingProduct) {
                return prevCart.map((item) => {
                    if( item.product_id === product.product_id ){
                        return {
                            ...item,
                            quantity: item.quantity + 1
                        }
                    }

                    return item
                }
                    
                );
            }
        
            
            return [...prevCart, {...product, quantity: 1}]
        })
    }




    const totalPrice = cart.reduce((total, item) => {
        return total + item.price * item.quantity
    }, 0)

    const totalProduct = cart.reduce((total, item)=>{
        return total + item.quantity
    }, 0)

    return (
           <ProductContext.Provider
            value={{
                products,
                loading,
                cart,
                setCart,
                totalPrice,
                totalProduct,
                loadProducts,
                getPagination,
                addtoCard
            }}
        >
            {children}
          
        </ProductContext.Provider>
    )
}

export default ProductProvider;