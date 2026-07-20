import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import Auth from '../pages/auth/Auth'
import Dashboard from '../pages/dashboard/Dashboard'
import DashboardHome from '../pages/dashboard/pages/home/DashboardHome'
import UserMg from '../pages/dashboard/pages/users/UserMg'
import EmployeeMg from '../pages/dashboard/pages/employees/EmployeeMg'

export default function RouteConfig() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='*' element={<Auth />}></Route>
        <Route path='/dashboard' element={<Dashboard />}>
          <Route index element={<DashboardHome />}></Route>
          <Route path='user-mg' element={<UserMg />}></Route>
          <Route path='employee-mg' element={<EmployeeMg />}></Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}