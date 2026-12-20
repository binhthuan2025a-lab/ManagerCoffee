
import { useState, useEffect } from "react";

const categories = [
    { id: 1, name: "Drink"},
    { id: 2, name: "Combo"},
    { id: 3, name: "Food"},
]

const ProductFilter = ({ onFilter }) => {
    const [keyword, setKeyword] = useState("");
    const [selectedCategories, setSelectedCategories] = useState([]);
    const formatPrice = (price) =>
        price.toLocaleString("vi-VN");

    const handleFilter = (e, categoryName) => {
        const type = e.target.type
  
        if(type === "text"){
            const value = e.target.value
            setKeyword(value)
        } else if (type === "checkbox"){
            const checked = e.target.checked
            setSelectedCategories(prev => 
                checked
                    ? [...prev, categoryName]
                    : prev.filter(name => name !== categoryName)
            )
        }
       
    }

    useEffect(() => {
        onFilter({
            keySearch: keyword,
            categories: selectedCategories
        });
    }, [keyword, selectedCategories]);

    const handleSearch = (e) => {
        const value = e.target.value
        setKeyword(value)
        onFilter({
            search: value,
            categories: selectedCategories
        })
    }

    const handleCategory = (categoryId, e) => {
        if(checked) {
            updateCategories =  [
                ...selectedCategories,
                categoryId
            ]
        } else {
            updateCategories = setSelectedCategories(prev => 
                prev.filter(id => id !== categoryId)
            )
        }
        onFilter({
            search: keyword,
            categories: updateCategories
        })
    }




    return (
       <div className="w-full bg-white rounded-2xl
                        border border-slate-200 p-5
                        shadow-sm space-y-6">

            {/* Search */}
            <div>
                <h3 className="font-bold text-slate-800 mb-3">
                    Tìm kiếm sản phẩm
                </h3>
   

                <div className="flex items-center border
                                border-slate-200 rounded-xl
                                px-3 focus-within:border-blue-500">

            

                    <input
                        type="text"
                        value={keyword}
                        placeholder="Nhập tên sản phẩm..."
                        className="w-full p-3 outline-none text-sm"
                        onChange={handleFilter}
                    />
                </div>
            </div>

            {/* Category */}
            <div>
                <h3 className="font-bold text-slate-800 mb-3">
                    Danh mục sản phẩm
                </h3>

                <div className="space-y-1">
                    {categories.map(category => (
                        <div class="flex items-center">
                        <label
                            class="relative flex cursor-pointer items-center rounded-full p-3"
                            for="ripple-on"
                            data-ripple-dark="true"
                        >
                            <input
                            id="ripple-on"
                            type="checkbox"
                            class="peer relative h-5 w-5 cursor-pointer appearance-none rounded border border-slate-300 shadow hover:shadow-md transition-all before:absolute before:top-2/4 before:left-2/4 before:block before:h-12 before:w-12 before:-translate-y-2/4 before:-translate-x-2/4 before:rounded-full before:bg-slate-400 before:opacity-0 before:transition-opacity checked:border-slate-800 checked:bg-slate-800 checked:before:bg-slate-400 hover:before:opacity-10"
                            onChange={(e) =>
                                handleFilter(e, category.name)
                            }
                            />
                            <span class="pointer-events-none absolute top-2/4 left-2/4 -translate-y-2/4 -translate-x-2/4 text-white opacity-0 transition-opacity peer-checked:opacity-100">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-3.5 w-3.5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                stroke="currentColor"
                                stroke-width="1"
                            >
                                <path
                                fill-rule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clip-rule="evenodd"
                                ></path>
                            </svg>
                            </span>
                        </label>
                        <label class="cursor-pointer text-slate-600 text-sm"
                            for="ripple-on"
                        >
                            {category.name}
                        </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProductFilter;
