import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        show_cart: false
    },
    reducers: {
        setshow_cart: (state, action) => {
            state.show_cart = action.payload;
        },
    },
})

export const { setshow_cart } = cartSlice.actions
export default cartSlice.reducer;
