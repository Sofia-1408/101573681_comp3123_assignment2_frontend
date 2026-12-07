import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Container, Card, Button, Alert, Spinner, Row, Col } from 'react-bootstrap'
import api from '../services/api.js'

function EmployeeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  //retrieve the selected employee from Express
  useEffect(() => {
    async function fetchEmployee() {
      try {
        const response = await api.get(`/emp/employees/${id}`)
        setEmployee(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load employee details.'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchEmployee()
  }, [id])
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Loading employee details...</p>
      </Container>
    )
  }
  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
        <Button onClick={() => navigate('/employees')}>
          Back to Employees
        </Button>
      </Container>
    )
  }
  if (!employee) {
    return (
      <Container className="py-5">
        <Alert variant="info">Employee not found.</Alert>
      </Container>
    )
  }
  //build the profile picture URL
  const pictureUrl = employee.profile_picture
    ? new URL(employee.profile_picture, import.meta.env.VITE_API_URL).href
    : null
  return (
    <Container className="py-5">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: '800px' }}>
        <Card.Body className="p-4">
          <h2 className="mb-4">Employee Details</h2>
          <div className="text-center mb-4">
            {pictureUrl ? (
              <img
                src={pictureUrl}
                alt={`${employee.first_name} ${employee.last_name}`}
                width="120"
                height="120"
                className="rounded-circle object-fit-cover"
              />
            ) : (
              <p className="text-muted">No profile picture</p>
            )}
            <h3 className="mt-3">
              {employee.first_name} {employee.last_name}
            </h3>
          </div>
          <Row className="mb-3">
            <Col md={6}>
              <strong>First Name:</strong>
              <p>{employee.first_name}</p>
            </Col>
            <Col md={6}>
              <strong>Last Name:</strong>
              <p>{employee.last_name}</p>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col md={6}>
              <strong>Email:</strong>
              <p>{employee.email}</p>
            </Col>
            <Col md={6}>
              <strong>Department:</strong>
              <p>{employee.department}</p>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col md={6}>
              <strong>Position:</strong>
              <p>{employee.position}</p>
            </Col>
            <Col md={6}>
              <strong>Salary:</strong>
              <p>${employee.salary?.toLocaleString()}</p>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col md={6}>
              <strong>Date of Joining:</strong>
              <p>
                {new Date(employee.date_of_joining).toLocaleDateString(
                  'en-CA',
                  { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }
                )}
              </p>
            </Col>
          </Row>
          <div className="d-flex gap-2">
            <Button
              variant="primary"
              onClick={() => navigate(`/employees/${id}/edit`)}
            >
              Edit Employee
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/employees')}
            >
              Back to Employees
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
export default EmployeeDetails