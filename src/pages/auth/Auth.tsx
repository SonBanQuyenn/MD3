import { useState } from 'react'
import { useForm } from 'react-hook-form'
import './auth.scss'
import { Apis } from '../../apis';
import { createFakeJwt } from '../../utils/jwt.util';
import { Spin } from 'antd';

// Định nghĩa kiểu dữ liệu cho Form
interface LoginFormInputs {
  username: string;
  password: string;
  remember: boolean;
}

export default function Auth() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false)

  // Khởi tạo React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormInputs>({
    defaultValues: {
      username: '',
      password: '',
      remember: false
    }
  });

  // Hàm xử lý khi submit thành công (nhận data đã typed sạch sẽ)
  const loginHandle = async (data: LoginFormInputs) => {
    if (loading) return
    setLoading(true)
    let user = await Apis.user.login(data);

    if (user) {
      const tokenPayload = {
        id: String(user.id),
        username: user.username,
        isMaster: user.isMaster 
      };

      let token = await createFakeJwt(tokenPayload, "phuocntb")
      localStorage.setItem("access_token", token)

      setTimeout(() => {
        setLoading(false)
        window.location.href = "/dashboard"
      }, 2000)
    } else {
      setLoading(false)
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 font-sans antialiased px-4">
      {/* Auth Card - Đổ bóng chuẩn Google Material */}
      <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-lg shadow-md border border-gray-100">

        {/* Header / Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-red-600 text-white font-bold text-2xl flex items-center justify-center rounded-full mx-auto mb-4 shadow-sm shadow-red-600/20">
            M
          </div>
          <h2 className="text-2xl font-medium text-gray-800 tracking-tight">Chào mừng trở lại</h2>
          <p className="text-sm text-gray-500 mt-1">Vui lòng đăng nhập để tiếp tục</p>
        </div>

        {/* Form Đăng Nhập */}
        <form onSubmit={handleSubmit(loginHandle)} className="space-y-5">

          {/* Username */}
          <div>
            <label className="block text-gray-600 font-medium text-sm mb-2">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                {/* User Icon */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="example@domain.com"
                {...register("username", { required: "Vui lòng nhập tài khoản hoặc email" })}
                className={`w-full h-11 pl-10 pr-4 rounded border outline-none transition-all placeholder-gray-400 text-gray-800 text-sm ${errors.username
                  ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  : "border-gray-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  }`}
              />
            </div>
            {errors.username && (
              <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.username.message}</p>
            )}
          </div>

          {/* Mật khẩu */}
          <div>
            <label className="block text-gray-600 font-medium text-sm mb-2">
              Mật khẩu
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                {/* Lock Icon */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                {...register("password", { required: "Vui lòng nhập mật khẩu" })}
                className={`w-full h-11 pl-10 pr-10 rounded border outline-none transition-all placeholder-gray-400 text-gray-800 text-sm ${errors.password
                  ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  : "border-gray-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  }`}
              />
              {/* Nút Ẩn/Hiện Mật khẩu */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.password.message}</p>
            )}
          </div>

          {/* Remember me & Quên mật khẩu */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                {...register("remember")}
                className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500 accent-red-600"
              />
              <span className="ml-2 text-sm text-gray-600">Ghi nhớ đăng nhập</span>
            </label>
            <a href="#forgot" className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors">
              Quên mật khẩu?
            </a>
          </div>

          {/* Nút Đăng Nhập Chính */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium tracking-wide rounded shadow-sm hover:shadow transition-all uppercase text-sm outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 flex items-center justify-center gap-2"
            >
              {loading && <Spin size="small" />}
              <span>Đăng nhập</span>
            </button>
          </div>
        </form>

        {/* Đường chia cách */}
        <div className="relative flex py-5 items-center">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase tracking-wider font-normal">Hoặc</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        {/* Nút Đăng Nhập Google */}
        <button
          type="button"
          className="w-full h-11 rounded border border-gray-300 text-gray-700 font-medium flex items-center justify-center gap-2.5 bg-white shadow-sm hover:bg-gray-50 hover:border-gray-400 transition-all text-sm outline-none"
        >
          {/* Google Icon SVG */}
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.436 2.114 15.618 1 12.24 1A10.97 10.97 0 0 0 1.25 12a10.97 10.97 0 0 0 10.99 11c5.73 0 9.541-4.01 9.541-9.71 0-.653-.07-1.151-.152-1.651H12.24z"
            />
          </svg>
          <span>Tiếp tục với Google</span>
        </button>
      </div>
    </div>
  );
}