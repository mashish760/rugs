import { configureStore } from '@reduxjs/toolkit';
import { attributesReducer, tagsReducer,colorReducer } from './features/attributes/attributesSlice';

export const store = configureStore({
  reducer: {
    attributes: attributesReducer,
    tags: tagsReducer,
    colors: colorReducer,
  }
}); 