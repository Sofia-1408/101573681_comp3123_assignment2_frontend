import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Button, Table, Alert, Spinner, Form, Row, Col } from 'react-bootstrap'
import api from '../services/api.js'

function Employees() {
  const navigate = useNavigate()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  //search fields
  const [department, setDepartment] = useState('')
  const [position, setPosition] = useState('')
  //get employees (of the user)
  useEffect(() => {
    async function fetchEmployees() {
      try {
        const response = await api.get('/emp/employees')
        setEmployees(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load employees.'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchEmployees()
  }, [])

  //search employees by department or position(or both)
  async function handleSearch(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const searchDepartment = department.trim()
      const searchPosition = position.trim()
      //if both fields are empty retrieve all employees
      if (!searchDepartment && !searchPosition) {
        const response = await api.get('/emp/employees')
        setEmployees(response.data)
      } else {
        //send the filters to the backend
        const params = {}
        if (searchDepartment) {
          params.department = searchDepartment
        }
        if (searchPosition) {
          params.position = searchPosition
        }
        const response = await api.get('/emp/employees/search', {
          params
        })
        setEmployees(response.data)
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to search employees.'
      )
    } finally {
      setLoading(false)
    }
  }
  //clear the search fields
  async function handleClearSearch() {
    setDepartment('')
    setPosition('')
    setError('')
    setLoading(true)
    try {
      const response = await api.get('/emp/employees')
      setEmployees(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load employees.'
      )
    } finally {
      setLoading(false)
    }
  }
  //delete an employee
  async function handleDelete(employee) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.first_name} ${employee.last_name}?`
    )
    if (!confirmed) {
      return
    }
    setError('')
    setDeletingId(employee._id)
    try {
      await api.delete('/emp/employees', {
        params: { eid: employee._id }
      })
      //remove the deleted employee
      setEmployees((currentEmployees) =>
        currentEmployees.filter((item) => item._id !== employee._id)
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete employee. Please try again.'
      )
    } finally {
      setDeletingId(null)
    }
  }
  return (
    <Container className="py-5">
      <h1 className="mb-4">Employee Management</h1>
      {/*employee search controls*/}
      <Form onSubmit={handleSearch} className="mb-4">
        <Row className="g-3 align-items-end">
          <Col md={4}>
            <Form.Group controlId="searchDepartment">
              <Form.Label>Department</Form.Label>
              <Form.Control
                type="search"
                placeholder="Search department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                maxLength={100}
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group controlId="searchPosition">
              <Form.Label>Position</Form.Label>
              <Form.Control
                type="search"
                placeholder="Search position"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                maxLength={100}
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <div className="d-flex gap-2">
              <Button type="submit" disabled={loading}>
                Search
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleClearSearch}
                disabled={loading}
              >
                Clear
              </Button>
            </div>
          </Col>
        </Row>
      </Form>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? (
        <div className="text-center py-4">
          <Spinner animation="border" />
          <p className="mt-2">Loading employees...</p>
        </div>
      ) : employees.length === 0 ? (
        <Alert variant="info">
          No employees found.
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Picture</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Position</th>
              <th>Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee._id}>
                <td>
                  {employee.profile_picture ? (
                    <img
                      src={new URL(
                        employee.profile_picture,
                        import.meta.env.VITE_API_URL
                      ).href}
                      alt={`${employee.first_name} ${employee.last_name}`}
                      width="50"
                      height="50"
                      className="rounded-circle object-fit-cover"
                    />
                  ) : (
                    <span className="text-muted">No picture</span>
                  )}
                </td>
                <td>
                  {employee.first_name} {employee.last_name}
                </td>
                <td>{employee.email}</td>
                <td>{employee.department}</td>
                <td>{employee.position}</td>
                <td>${employee.salary?.toLocaleString()}</td>
                <td>
                  <div className="d-flex gap-2">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => navigate(`/employees/${employee._id}`)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      disabled={deletingId !== null}
                      onClick={() => handleDelete(employee)}
                    >
                      {deletingId === employee._id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  )
}
export default Employees