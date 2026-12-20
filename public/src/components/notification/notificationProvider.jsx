import { useState, useCallback, useRef } from "react";
import { NotificationContext } from "./notificationContext"

const NotificationProvider = ({ children }) => {
    const [notification, setNotification] = useState(null);
    const timeoutRef = useRef(null);

    const showNotification = useCallback((message, type = "success") => {
        clearTimeout(timeoutRef.current);

        setNotification({ message, type });

        timeoutRef.current = setTimeout(() => {
            setNotification(null);
        }, 3000);
    }, []);

    const closeNotification = () => {
        clearTimeout(timeoutRef.current);
        setNotification(null);
    };

    const colors = {
        success: "bg-green-600",
        error: "bg-red-600",
        warning: "bg-yellow-500",
        info: "bg-blue-600"
    };

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {children}

            {notification && (
                <div className="fixed top-5 right-5 z-[9999] animate-in slide-in-from-right duration-300">
                    <div className={`
                        flex items-center gap-3
                        min-w-[280px] max-w-sm
                        p-4 rounded-lg shadow-lg text-white
                        ${colors[notification.type] || colors.success}
                    `}>
                        <p className="flex-1 text-sm font-medium">
                            {notification.message}
                        </p>

                        <button
                            onClick={closeNotification}
                            className="hover:opacity-70"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}
        </NotificationContext.Provider>
    );
};

export default NotificationProvider