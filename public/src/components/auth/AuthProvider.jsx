
import axios from "axios";
import { AuthContext } from "./AuthContext";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()
    const queryClient = useQueryClient()
   
    useEffect(() => {
        let active = true;
        // tranh dang nhap lai reload lai trang va da login
        const fetchMe = async () => {
  
            try {
                const res = await axios.get("http://localhost:3000/api/v1/auth/me", {
                    withCredentials: true,
                });
                setUser(res.data);
            } catch (err) {
                
                setUser(null);
            } finally {
               
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchMe();

        return () => {
            active = false;
        };
    }, []);

    const login = async (credentials) => {
        try {
            const res = await axios.post("http://localhost:3000/api/v1/auth/login", credentials, {
                withCredentials: true
            })
            const userData = res.data
            setUser(userData)
            return userData
        } catch(err) {
            return err.response.data
        }
    }

    const logout = async () => {
        try {
            await axios.post("http://localhost:3000/api/v1/auth/logout", {}, { withCredentials: true })
            setUser(null)
            queryClient.clear()
            navigate("/login", { replace: true })
        } catch (err) {
            console.log(err)
        }
    }

    return (
        <AuthContext.Provider value={{user, loading, login, logout}}>
            {children}
        </AuthContext.Provider>
    )
}