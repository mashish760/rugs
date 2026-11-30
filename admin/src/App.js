import "./index.css";
import AllRoutes from "./components/routes";
import { ThemeProvider } from "./provider/ThemeProvider";
import { AuthProvider } from "./provider/AuthProvider";
import 'react-date-range/dist/styles.css'; // main style file
import 'react-date-range/dist/theme/default.css'; // theme css file
import 'react-select-search/style.css'
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


function App() {
  return (
    <div>
      <ThemeProvider>
        <AuthProvider>
          <AllRoutes />
        </AuthProvider>
        {/* <AllRoutes  /> */}
        <ToastContainer position="top-right" autoClose={5000} />
      </ThemeProvider>
    </div>
  );
}

export default App;
