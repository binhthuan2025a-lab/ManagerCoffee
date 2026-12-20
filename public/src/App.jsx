
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import {BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import './App.css'
import MainPage from "./pages/mainPage"
import LoginPage from "./pages/loginPage"
import EmployeesPage from "./pages/employeePage"
import ForbiddenPage from './pages/403'
import AdminPage from "./pages/adminPage"
import { AuthProvider } from "./components/auth/AuthProvider";
import ProtectedRoute  from "./components/auth/ProtecedRoute"



function App() {
  
  return (

    <BrowserRouter>
      <AuthProvider>
      <Routes>
          <Route path="/" element={<MainPage/>}/>
          <Route path="/login" element={<LoginPage/>}/>
          <Route element={<ProtectedRoute allowedRoles={["NV", "admin"]}/>}>
            <Route path="/nv" element={<EmployeesPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["admin"]}/>}>
            <Route path='/admin' element={<AdminPage/>}/>
          </Route>
          <Route path="/403" element={<ForbiddenPage />} />
        </Routes>
      </AuthProvider>
     </BrowserRouter>

  );
  
}

export default App
