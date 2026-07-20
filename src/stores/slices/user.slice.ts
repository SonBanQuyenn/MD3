import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { User } from "../../interfaces/user.interface";
import { Apis } from "../../apis";
import { parseFakeJwt } from "../../utils/jwt.util";


interface UserState {
    loading: boolean;
    data: User | null | undefined
}

interface JwtPayload {
    id: string;
    username: string;
    isMaster: boolean;
}

const initialState: UserState = {
    loading: false,
    data: null
}


const UserSlice = createSlice({
    name: "user",
    initialState,
    reducers: {},
    extraReducers: (bd) => {
        bd.addCase(getUserProfile.pending, (state) => {
            state.loading = true
        })
        bd.addCase(getUserProfile.fulfilled, (state, action) => {
            state.data = action.payload
            state.loading = false
        })
        bd.addCase(getUserProfile.rejected, (state) => {
            state.loading = false
        })
    }
})

export const getUserProfile = createAsyncThunk(
    "get_user_profile",
    async () => {
        let token = localStorage.getItem("access_token");
        if (!token) {
            return null
        }
        try {
            const payload = await parseFakeJwt<JwtPayload>(token, "phuocntb");
            const userId = payload.id;
            if (!userId) {
                console.error('No user ID in token');
                return null;
            }
            console.log('User ID from token:', userId);
            let data = await Apis.user.profile(token);
            if (data) {
                data.isMaster = payload.isMaster || false;
            }

            return data;
        } catch (error) {
            console.error('Get profile error:', error);
            return null;
        }
        // let data = await Apis.user.profile(token)
        // return data
    }
)
export const userReducer = UserSlice.reducer;