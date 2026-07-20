import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Apis } from '../../../../apis'
import { Skeleton } from 'antd'
import {
    UserOutlined,
    TeamOutlined,
    ArrowRightOutlined,
    RiseOutlined
} from '@ant-design/icons'

interface StatCardData {
    key: string
    title: string
    value: number | null
    icon: React.ReactNode
    accent: string // tailwind bg/text pair cho icon
    linkTo: string
    linkLabel: string
}

export default function DashboardHome() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [userTotal, setUserTotal] = useState<number | null>(null)
    const [employeeTotal, setEmployeeTotal] = useState<number | null>(null)

    useEffect(() => {
        let mounted = true
        setLoading(true)

        Promise.all([
            Apis.user.findList("1"),
            Apis.employee.findList("1"),
        ])
            .then(([userRes, employeeRes]) => {
                if (!mounted) return
                setUserTotal(typeof userRes?.items === 'number' ? userRes.items : null)
                setEmployeeTotal(typeof employeeRes?.items === 'number' ? employeeRes.items : null)
            })
            .finally(() => {
                if (mounted) setLoading(false)
            })

        return () => { mounted = false }
    }, [])

    const stats: StatCardData[] = [
        {
            key: 'users',
            title: 'Tổng số User',
            value: userTotal,
            icon: <UserOutlined />,
            accent: 'bg-blue-50 text-blue-600',
            linkTo: 'user-mg',
            linkLabel: 'Quản lý User',
        },
        {
            key: 'employees',
            title: 'Tổng số Nhân viên',
            value: employeeTotal,
            icon: <TeamOutlined />,
            accent: 'bg-indigo-50 text-indigo-600',
            linkTo: 'employee-mg',
            linkLabel: 'Quản lý Employee',
        },
    ]

    return (
        <div className="w-full h-full text-left">
            {/* Welcome banner */}
            <div className="bg-blue-600 rounded-3xl p-8 mb-8 text-white relative overflow-hidden">
                <div className="relative">
                    <div className="flex items-center gap-2 text-blue-100 text-sm font-medium mb-2">
                        <RiseOutlined />
                        <span>Tổng quan hệ thống</span>
                    </div>
                    <h2 className="text-2xl font-bold mb-1">Chào mừng quay lại</h2>
                    <p className="text-blue-100 text-sm max-w-md">
                        Đây là trang tổng quan quản trị. Chọn một mục bên dưới hoặc từ thanh điều hướng để bắt đầu quản lý.
                    </p>
                </div>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {stats.map((stat) => (
                    <button
                        key={stat.key}
                        onClick={() => navigate(stat.linkTo)}
                        className="text-left bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 hover:shadow-md hover:border-blue-200 transition-all group"
                    >
                        <div className="flex items-start justify-between mb-6">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${stat.accent}`}>
                                {stat.icon}
                            </div>
                            <ArrowRightOutlined className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all mt-2" />
                        </div>

                        <p className="text-sm text-gray-400 font-medium mb-1">{stat.title}</p>
                        {loading ? (
                            <Skeleton.Input active size="small" style={{ width: 80, height: 32 }} />
                        ) : (
                            <p className="text-3xl font-extrabold text-gray-900">
                                {stat.value ?? '—'}
                            </p>
                        )}

                        <p className="text-xs font-semibold text-blue-600 mt-4 group-hover:underline">
                            Đi tới {stat.linkLabel}
                        </p>
                    </button>
                ))}
            </div>
        </div>
    )
}