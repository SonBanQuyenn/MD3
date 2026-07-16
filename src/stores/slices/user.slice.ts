import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { User } from "../../interfaces/user.interface";
import { Apis } from "../../apis";


interface UserState {
    loading: boolean;
    data: User | null | undefined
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
        bd.addCase(getUserProfile.pending, (state, action) => {
            state.loading = true
        })
        bd.addCase(getUserProfile.fulfilled, (state, action) => {
            state.data = action.payload
            state.loading = false
        })
        bd.addCase(getUserProfile.rejected, (state, action) => {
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
        let data = await Apis.user.profile(token)
        return data
    }
)
export const userReducer = UserSlice.reducer;