import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import type { StoreType } from '../../stores'

import {
  UserOutlined,
  TeamOutlined,
  HomeOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  SearchOutlined,
  LogoutOutlined,
  RightOutlined
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router';

export default function Dashboard() {
  const navigate = useNavigate()
  // State quản lý tab đang được chọn
  const [activeTab, setActiveTab] = useState('users');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    {
      name: 'Trang chủ',
      icon: HomeOutlined,
      description: 'Tổng quan hệ thống',
      id: "dashboard",
      to: "/dashboard"
    },
    {
      name: 'Quản lý User',
      icon: UserOutlined,
      description: 'Quản lý tài khoản khách hàng và phân quyền',
      id: "user-mg",
      to: "user-mg"
    },
    {
      name: 'Quản lý Employee',
      icon: TeamOutlined, // Sử dụng icon Team đại diện cho nhóm nhân viên
      description: 'Điều hành danh sách và phòng ban nhân sự',
      id: "employee-mg",
      to: "employee-mg"
    }
  ];

  // Tiêu đề trang theo tab đang active, dùng để hiển thị đúng cho từng route con (kể cả trang chủ dashboard)
  const pageTitles: Record<string, string> = {
    'dashboard': 'Tổng quan hệ thống',
    'user-mg': 'Quản lý User',
    'employee-mg': 'Quản lý Employee',
  };
  const userStore = useSelector((s: StoreType) => s.userStore);

  useEffect(() => {
    if (!userStore.loading) {
      if (!userStore.data) {
        window.location.href = "/"
      }
    }
  }, [userStore.data])


  const location = useLocation();

  useEffect(() => {
    // 1. Lấy pathname (ví dụ: "/admin/employee/list" hoặc "/admin/users/")
    const pathname = location.pathname;

    // 2. Tách các segment bằng dấu "/" và lọc bỏ các phần tử rỗng (tránh trường hợp URL kết thúc bằng "/")
    const pathSegments = pathname.split('/').filter(Boolean);

    // 3. Lấy phần tử cuối cùng
    const lastSegment = pathSegments[pathSegments.length - 1] || '';


    setActiveTab(lastSegment)

  }, [location]); // Lắng nghe mỗi khi đối tượng location thay đổi

  return (
    <>
      {(userStore.data && !userStore.loading) && <div className="min-h-screen bg-[#F3F6FD] text-[#2D3748] font-sans flex">
        {/* SIDEBAR */}
        <aside className={`bg-white h-screen fixed md:sticky top-0 left-0 z-40 border-r border-[#E2E8F0] flex flex-col justify-between transition-all duration-300 ${isSidebarOpen ? 'w-80' : 'w-20'}`}>
          <div>
            {/* Logo / Brand Header */}
            <div className="h-20 flex items-center justify-between px-6 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                  M
                </div>
                {isSidebarOpen && (
                  <span className="font-bold text-xl tracking-wide text-gray-800 whitespace-nowrap">
                    Dashboard <span className="text-blue-600">Admin</span>
                  </span>
                )}
              </div>

              {/* Toggle Button cho Desktop */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden md:flex p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
              >
                {isSidebarOpen ? <MenuFoldOutlined className="text-lg" /> : <MenuUnfoldOutlined className="text-lg" />}
              </button>
            </div>

            {/* Navigation Menu */}
            <nav className="p-4 space-y-2">
              {isSidebarOpen && (
                <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                  Chức năng chính
                </p>
              )}

              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      navigate(item.to)
                    }}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group relative ${isActive
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'hover:bg-gray-50 text-gray-500 hover:text-gray-800'
                      }`}
                  >
                    {/* Active Indicator Line */}
                    {isActive && (
                      <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-blue-600 rounded-r-full" />
                    )}

                    <span className={`text-xl flex items-center justify-center transition-transform group-hover:scale-105 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                      <Icon />
                    </span>

                    {isSidebarOpen && (
                      <div className="text-left flex-1">
                        <p className="text-sm">{item.name}</p>
                      </div>
                    )}

                    {isSidebarOpen && isActive && (
                      <RightOutlined className="text-xs text-blue-500" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer / Logout */}
          <div className="p-4 border-t border-[#E2E8F0]">
            <button onClick={() => {
              localStorage.removeItem("access_token")
              window.location.reload()
            }} className="cursor-pointer w-full flex items-center gap-4 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors group">
              <span className="text-xl flex items-center justify-center group-hover:text-red-500">
                <LogoutOutlined />
              </span>
              {isSidebarOpen && <span className="text-sm font-medium">Đăng xuất</span>}
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* HEADER */}
          <header className="h-20 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6 md:px-10 sticky top-0 z-30">
            {/* Left: Mobile Menu Button & Search */}
            <div className="flex items-center gap-4 flex-1">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <MenuUnfoldOutlined className="text-xl" />
              </button>

              {/* Thanh Tìm Kiếm */}
              <div className="hidden sm:flex items-center gap-2 bg-[#F8FAFC] px-4 py-2 rounded-xl border border-gray-100 max-w-md w-full">
                <SearchOutlined className="text-gray-400 text-base" />
                <input
                  type="text"
                  placeholder="Tìm kiếm..."
                  className="bg-transparent border-none outline-none text-sm w-full placeholder-gray-400 focus:ring-0"
                />
              </div>
            </div>

            {/* Right: Notifications & Profile */}
            <div className="flex items-center gap-6">
              <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500 relative">
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                <BellOutlined className="text-xl" />
              </button>

              <div className="h-8 w-px bg-gray-200"></div>

              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800">{userStore.data.username}</p>
                  <p className="text-xs text-gray-400 font-medium">{userStore.data.isMaster ? "Quản Trị Viên" : "Thành Viên"}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center font-bold text-blue-600">
                  A
                </div>
              </div>
            </div>
          </header>

          {/* CONTAINER CONTENT */}
          <main className="flex-1 p-6 md:p-10 max-w-[1600px] w-full mx-auto">
            {/* Page Title */}
            <div className="mb-8">
              <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">Hệ thống quản lý</div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                {pageTitles[activeTab] || 'Tổng quan hệ thống'}
              </h1>
            </div>

            {/* Nội dung mẫu cho vùng hiển thị chức năng */}
            <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-8 min-h-[500px] flex flex-col items-center justify-center text-center">
              <Outlet />
            </div>
          </main>
        </div>
      </div>}
    </>
  )
}