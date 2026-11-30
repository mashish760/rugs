import { configureStore } from '@reduxjs/toolkit'
import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage' // defaults to localStorage
import { combineReducers } from 'redux'
import catSlice from "./slices/categorySlice";
import userSlice from "./slices/userSlice";
import loaderSlice from "./slices/loaderSlice";
import cartSlice from "./slices/cartSlice";

const rootReducer = combineReducers({
  categories: catSlice,
  user_details: userSlice,
  loader_data: loaderSlice,
  cart_data: cartSlice
});

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['user_details'],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // required for redux-persist
    })
})

export const persistor = persistStore(store)
