import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Employees from './pages/Employees.jsx'
import AddEmployee from './pages/AddEmployee.jsx'
import EmployeeDetails from './pages/EmployeeDetails.jsx'
import EditEmployee from './pages/EditEmployee.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AppNavbar from './components/AppNavbar.jsx'

function App() {
  return (
    <>
      <AppNavbar />
      <Routes>
        {/*redirect to homepage after login*/}
        <Route path="/" element={<Navigate to="/login" replace />} />
        {/*public pages*/}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        {/*employee management (only logged in user)*/}
        <Route
          path="/employees"
          element={
            <ProtectedRoute>
              <Employees />
            </ProtectedRoute>
          }
        />
        {/*add employee needs authentication*/}
        <Route
          path="/employees/add"
          element={
            <ProtectedRoute>
              <AddEmployee />
            </ProtectedRoute>
          }
        />
        {/*emplyee details needs authentication */}
        <Route
          path="/employees/:id"
          element={
            <ProtectedRoute>
              <EmployeeDetails />
            </ProtectedRoute>
          }
        />
        {/*edit employee needs authentication*/}
        <Route
          path="/employees/:id/edit"
          element={
            <ProtectedRoute>
              <EditEmployee />
            </ProtectedRoute>
          }
        />
        {/*handle URLs that dont exist*/}
        <Route
          path="*"
          element={<h1 className="text-center mt-5">Page not found</h1>}
        />
      </Routes>
    </>
  )
}
export default App