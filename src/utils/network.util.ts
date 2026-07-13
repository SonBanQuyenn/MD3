import axios from "axios"

export const NetworkUtil = {
    checkInternetLive: async () => {
        try {
            await axios.get("https://testest.free.beeceptor.com")
            return true
        }catch(err) {
            return false
        }
    }
}