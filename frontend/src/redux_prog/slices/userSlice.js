import { createSlice } from '@reduxjs/toolkit';
let userAgent;
let platform;
if (typeof window !== 'undefined') {
  userAgent = window?.navigator.userAgent;
  platform = window?.navigator.platform;
}

function getSimpleFingerprint() {
  if (typeof window === 'undefined') return null;

  try {
    const userAgent = navigator.userAgent || '';
    const screenData = window.screen
      ? [screen.height, screen.width, screen.colorDepth].join('x')
      : 'unknown';
    const language = navigator.language || '';
    const timezoneOffset = new Date().getTimezoneOffset();
    const hasSessionStorage = !!window.sessionStorage;
    const hasLocalStorage = !!window.localStorage;
    const indexedDBType = typeof window.indexedDB;
    const bodyLength = document.body?.innerText?.length || 0;

    const data = [
      userAgent,
      screenData,
      language,
      timezoneOffset,
      hasSessionStorage,
      hasLocalStorage,
      indexedDBType,
      bodyLength,
    ];

    // alert(btoa(data.join('||')))

    return btoa(data.join('||'));
  } catch (e) {
    console.warn('Fingerprint generation failed:', e);
    return null;
  }
}

// const randomString = Math.random().toString(20).substring(2, 14) + Math.random().toString(20).substring(2, 14);

//export const deviceID = `device-${userAgent}-${platform}`;
export const deviceID = `device-${getSimpleFingerprint()}`;
console.log(deviceID,"???????????????")
const userSlice = createSlice({
  name: 'users',
  initialState: {
    user_detail: {
      user: {
        id: deviceID
      }
    },
    total_favs: 0,
    total_cart: 0,
    qty_changed:false
  },
  reducers: {
    setuser_detail: (state, action) => {
      state.user_detail = action.payload;
    },
    settotal_favs: (state, action) => {
      state.total_favs = action.payload;
    },
    settotal_cart: (state, action) => {
      state.total_cart = action.payload;
    },
    setqty_changed: (state, action) => {
      state.qty_changed = action.payload;
    },
  },
})

export const { setuser_detail, settotal_favs, settotal_cart, setqty_changed } = userSlice.actions
export default userSlice.reducer;
