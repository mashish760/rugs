import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  data: [],
  loading: false,
  error: null,
};

// Attributes slice
const attributesSlice = createSlice({
  name: 'attributes',
  initialState,
  reducers: {
    fetchAttributesStart(state) {
      state.loading = true;
      state.error = null;
    },
    fetchAttributesSuccess(state, action) {
      state.data = action.payload;
      state.loading = false;
    },
    fetchAttributesFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    updateAttributes(state, action) {
      const index = state.data.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.data[index] = { ...state.data[index], ...action.payload };
      }
    },
  },
});

// Tag slice (if used later)
const tagSlice = createSlice({
  name: 'tags',
  initialState,
  reducers: {
    fetchTagSuccess(state, action) {
      console.log("ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ")
      state.data = action.payload;
      state.loading = false;
    },
  },
});
// Tag slice (if used later)
const colorSlice = createSlice({
  name: 'colors',
  initialState,
  reducers: {
    fetchColorsSuccess(state, action) {
      state.data = action.payload;
      state.loading = false;
    },
  },
});

const levelManagementSlice = createSlice({
  name: 'levelManagement',
  initialState,
  reducers: {
    fetchLevelManagementSuccess(state, action) {
      console.log("ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ")
      state.data = action.payload;
      state.loading = false;
    },
  },
});

// Export actions
export const {
  fetchAttributesStart,
  fetchAttributesSuccess,
  fetchAttributesFailure,
  updateAttributes,
} = attributesSlice.actions;

export const { fetchTagSuccess } = tagSlice.actions;
export const { fetchColorsSuccess } = colorSlice.actions;
export const { fetchLevelManagementSuccess } = levelManagementSlice.actions;

// Export reducer
export const attributesReducer = attributesSlice.reducer;
export const tagsReducer = tagSlice.reducer;
export const colorReducer = colorSlice.reducer;
export const levelManagementReducer = levelManagementSlice.reducer;

// Selectors for attributes
export const selectAllAttributes = state => state.attributes.data;
export const selectAttributesLoading = state => state.attributes.loading;
export const selectAttributesError = state => state.attributes.error;
