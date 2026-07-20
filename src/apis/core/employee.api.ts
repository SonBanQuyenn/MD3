import { message } from "antd";
import axios from "axios";
import type { Employee, Gender } from "../../interfaces/employee.inteface";
import { parseFakeJwt } from "../../utils/jwt.util";

const SECRET = "phuocntb";

export interface EmployeeListResponse {
    data: Employee[];
    items: number;
    last: number;
}

export interface NewEmployee {
    name: string;
    phoneNumber: string;
    address: string;
    gender: Gender;
    isActive: boolean;
}

export interface UpdateEmployee {
    name?: string;
    phoneNumber?: string;
    address?: string;
    gender?: Gender;
    isActive?: boolean;
}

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
    } catch {
        message.error('Token không hợp lệ');
        return false;
    }
};

export const EmployeeApi = {
    findList: async (page: string, search?: string, per_page: string = "3"): Promise<EmployeeListResponse> => {
        try {
            let url = `http://localhost:3000/employees?_page=${page}&_per_page=${per_page}`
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
            return {
                data: [],
                items: 0,
                last: 1,
            }
        }
    },
    create: async (data: NewEmployee) => {
        if (!await requireMaster()) return null;
        try {
            let createRes = await axios.post("http://localhost:3000/employees", data)
            return createRes.data
        } catch (err) {
            message.error("Không thể tạo nhân viên")
            return null
        }
    },
    update: async (id: string | number, data: UpdateEmployee) => {
        if (!await requireMaster()) return null;
        try {
            const payload: UpdateEmployee = {}
            if (data.name !== undefined) payload.name = data.name
            if (data.phoneNumber !== undefined) payload.phoneNumber = data.phoneNumber
            if (data.address !== undefined) payload.address = data.address
            if (data.gender !== undefined) payload.gender = data.gender
            if (data.isActive !== undefined) payload.isActive = data.isActive

            let updateRes = await axios.patch(`http://localhost:3000/employees/${id}`, payload)
            return updateRes.data
        } catch (err) {
            message.error("Không thể cập nhật nhân viên")
            return null
        }
    },
    delete: async (id: string | number) => {
        if (!await requireMaster()) return false;
        try {
            await axios.delete(`http://localhost:3000/employees/${id}`)
            return true
        } catch (err) {
            message.error("Không thể xóa nhân viên")
            return false
        }
    }
}