import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import Auth from '../pages/auth/Auth'
import Dashboard from '../pages/dashboard/Dashboard'

export default function RouteConfig() {
  return (
    <BrowserRouter>
        <Routes>
            <Route path='*' element={<Auth/>}></Route>
            <Route path='/dashboard' element={<Dashboard/>}></Route>
        </Routes>
    </BrowserRouter>
  )
}
