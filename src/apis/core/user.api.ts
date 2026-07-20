import { message } from "antd";
import axios from "axios";
import { NetworkUtil } from "../../utils/network.util";
import bcrypt from "bcryptjs";
import type { User } from "../../interfaces/user.interface";
import { parseFakeJwt } from "../../utils/jwt.util";

const SECRET = "phuocntb";

const requireMaster = async (): Promise<boolean> => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        message.error('Vui lòng đăng nhập lại');
        return false;
    }

    try {
        const payload = await parseFakeJwt<{ isMaster: boolean }>(token, SECRET);
        if (!payload.isMaster) {
            message.error('Bạn không có quyền thực hiện hành động này!');
            return false;
        }
        return true;
    } catch (error) {
        console.error('requireMaster error:', error);
        message.error('Token không hợp lệ');
        return false;
    }
};

export interface UserLogin {
    username: string;
    password: string;
}

export interface NewUser {
    username: string;
    password: string;
    email: string;
}

export interface UpdateUser {
    username?: string;
    password?: string;
    email?: string;
    isMaster?: boolean;
}

export const UserApi = {
    login: async (data: UserLogin) => {
        try {
            let dr = await axios.get("http://localhost:3000/users?username=" + data.username)

            if (dr.data.length == 0) {
                throw ("username_not_found")
            }

            const user: User = dr.data[0];

            if (!bcrypt.compareSync(data.password, user.password)) {
                throw ("password_incorrect")
            }

            return user;

        } catch (err) {
            if (err == "username_not_found") {
                message.error("Không tìm thấy tài khoản")
                return null
            }
            if (err == "password_incorrect") {
                message.error("Mật khẩu không chính xác!")
                return null
            }

            if (err == "AxiosError: Network Error") {
                let isNetLive = await NetworkUtil.checkInternetLive()
                if (!isNetLive) {
                    message.error("Lỗi rớt mạng")
                } else {
                    message.error("không thể kết nối tới máy chủ")
                }
                return null
            }

            console.error('Login error:', err);
            message.error("Đã có lỗi xảy ra");
            return null;
        }
    },

    profile: async (token: string): Promise<User | null | undefined> => {
        try {
            const payload = await parseFakeJwt<{ id: string }>(token, "phuocntb");
            const userId = payload.id;

            console.log('Fetching user with ID:', userId);

            let getUserApiRes = await axios.get(`http://localhost:3000/users/${userId}`)
            return getUserApiRes.data
        } catch (err) {
            console.error('Get profile error:', err);
            return null
        }
    },

    findList: async (page: string, search?: string, per_page: string = "3") => {
        try {
            let url = `http://localhost:3000/users?_page=${page}&_per_page=${per_page}`
            if (search) {
                url += `&q=${encodeURIComponent(search)}`
            }
            const findListRes = await axios.get(url)
            const payload = findListRes.data
            const items = typeof payload.items === 'number' ? payload.items : payload.data?.length ?? 0
            const last = typeof payload.last === 'number' ? payload.last : Math.max(1, Math.ceil(items / Number(per_page)))
            return {
                data: Array.isArray(payload.data) ? payload.data : [],
                items,
                last,
            }
        } catch (err) {
            console.error('Find users error:', err);
            return {
                data: [],
                items: 0,
                last: 1,
            }
        }
    },

    create: async (data: NewUser) => {
        if (!await requireMaster()) return null;

        try {
            let createRes = await axios.post("http://localhost:3000/users", {
                ...data,
                isMaster: false
            })
            return createRes.data
        } catch (err) {
            console.error('Create user error:', err);
            message.error("Không thể tạo người dùng");
            return null
        }
    },

    update: async (id: string | number, data: UpdateUser) => {
        if (!await requireMaster()) return null;

        try {
            const payload: UpdateUser = {}
            if (data.username !== undefined) payload.username = data.username
            if (data.email !== undefined) payload.email = data.email
            if (data.isMaster !== undefined) payload.isMaster = data.isMaster
            if (data.password) payload.password = data.password

            let updateRes = await axios.patch(`http://localhost:3000/users/${id}`, payload)
            return updateRes.data
        } catch (err) {
            console.error('Update user error:', err);
            message.error("Không thể cập nhật người dùng")
            return null
        }
    },

    delete: async (id: string | number) => {
        if (!await requireMaster()) return false;

        try {
            await axios.delete(`http://localhost:3000/users/${id}`)
            return true
        } catch (err) {
            console.error('Delete user error:', err);
            message.error("Không thể xóa người dùng")
            return false
        }
    }
}