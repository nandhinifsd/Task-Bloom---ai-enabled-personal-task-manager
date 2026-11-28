
import { createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";


// Retrieve the JWT token from localStorage
const savedToken =localStorage.getItem("token");
 // Decode token safely
function getDecodedUser(token) {
    if (!token) return null;

    try {
        const decoded = jwtDecode(token);

        // Check token expiry
        if (!decoded.exp || decoded.exp <= Date.now() / 1000) {
            return null;
        }

        return decoded;

    } catch (error) {
        return null;
    }
}

const savedUser = getDecodedUser(savedToken);

const authSlice = createSlice({

    name: "auth",

    initialState: {
        token: savedUser ? savedToken : null,
        user: savedUser,
        isLoggedin: !!savedUser
    },

    reducers: {

        loginState: (state, action) => {

            const token = action.payload;

            const decodedUser = getDecodedUser(token);

            if (decodedUser) {
                state.token = token;
                state.user = decodedUser;
                state.isLoggedin = true;
            }

        },

        logoutState: (state) => {

            state.token = null;
            state.user = null;
            state.isLoggedin = false;

        }

    }

});

export const { loginState, logoutState } = authSlice.actions;

export default authSlice.reducer;