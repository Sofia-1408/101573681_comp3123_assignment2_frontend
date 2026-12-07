import { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Navbar, Nav, Container, Button } from 'react-bootstrap'
import AuthContext from '../context/AuthContext.js'

function AppNavbar() {
  const navigate = useNavigate()
  const { isAuthenticated, logout } = useContext(AuthContext)
  //log out/return to the login page
  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }
  return (
    <Navbar bg="dark" variant="dark" expand="md" collapseOnSelect>
      <Container>
        <Navbar.Brand as={Link}to={isAuthenticated ? '/employees' : '/login'}>Employee Management</Navbar.Brand>
        <Navbar.Toggle aria-controls="app-navbar" />
        <Navbar.Collapse id="app-navbar">
          <Nav className="ms-auto align-items-md-center gap-md-2">
            {isAuthenticated ? (
              <>
                <Nav.Link as={Link} to="/employees">
                  Employees
                </Nav.Link>
                <Nav.Link as={Link} to="/employees/add">
                  Add Employee
                </Nav.Link>
                <Button
                  variant="outline-light"
                  size="sm"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/signup">
                  Sign Up
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}
export default AppNavbar