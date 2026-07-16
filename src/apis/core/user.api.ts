import { message } from "antd";
import axios from "axios";
import { NetworkUtil } from "../../utils/network.util";
import bcrypt from "bcryptjs";
import type { User } from "../../interfaces/user.interface";
import { parseFakeJwt } from "../../utils/jwt.util";

export interface UserLogin {
    username: string;
    password: string;
}

export interface NewUser {
    username: string;
    password: string;
    email: string;
}

export const UserApi = {
    login: async (data: UserLogin) => {
        /* Call json server check tài khoản */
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
        }
    },
    profile: async (token: string): Promise<User | null | undefined> => {
        try {
            let userId = await parseFakeJwt(token, "phuocntb")
            let getUserApiRes = await axios.get("http://localhost:3000/users/" + userId)
            return getUserApiRes.data
        } catch (err) {
            return null
        }
    },
    findList: async (page: string, per_page: string = "3") => {
        try {
            let findListRes = await axios.get(`http://localhost:3000/users?_page=${page}&_per_page=${per_page}`)
            return findListRes.data
        }catch(err) {
            return []
        }
    },
    create: async (data: NewUser) => {
        try {
            let createRes = await axios.post("http://localhost:3000/users", {
                ...data,
                isMaster: false
            }) 
            return createRes.data
        }catch(err) {
            return null
        }
    }
}