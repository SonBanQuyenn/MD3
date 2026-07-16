import { configureStore } from "@reduxjs/toolkit";
import { getUserProfile, userReducer } from "./slices/user.slice";


const store = configureStore({
    reducer: {
        userStore: userReducer
    }
})

export type StoreType = ReturnType<typeof store.getState>

store.dispatch(getUserProfile())

export default store