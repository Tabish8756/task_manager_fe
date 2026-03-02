import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import LoginPage from "./pages/login-page"
import Register from "./pages/register-page"
import DashBoard from "./pages/dashboard"

function App() {

  return (
    <>
      <div>
       <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} /> 
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<DashBoard />} />
        </Routes>
       </Router>
      </div>
    </>
  )
}

export default App
