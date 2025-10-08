import { configureStore } from '@reduxjs/toolkit'
import { combineReducers } from 'redux'
import candidatesReducer from './slices/candidatesSlice'
import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage' // localStorage

const rootReducer = combineReducers({
  candidates: candidatesReducer
})

const persistConfig = {
  key: 'root',
  storage,
}

const persisted = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persisted,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false })
})

export const persistor = persistStore(store)
export default store
