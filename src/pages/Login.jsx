import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import api from '../services/api.js'
import AuthContext from '../context/AuthContext.js'

function Login() {
  const navigate = useNavigate()
  const { login } = useContext(AuthContext)
  const [form, setForm] = useState({
    email: '',
    password: ''
  })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  //update values
  function handleChange(e) {
    const { name, value } = e.target
    setForm({
      ...form,
      [name]: value
    })
  }
  //send login credentials to backend
  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    //validate email format if email is entered
    const identifier = form.email.trim()
    if (identifier.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      setMessage('Please enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      const response = await api.post('/user/login', {
        email: identifier,
        password: form.password
      })
      login(response.data.token)
      //redirect to employee management if successful login
      navigate('/employees')
    } catch (error) {
      if (error.response?.status === 429) {
        setMessage(
          'Too many login attempts. Please wait a few minutes and try again.'
        )
      } else if (error.response?.status === 401) {
        setMessage(
          error.response.data?.message ||
          'Invalid username, email or password.'
        )
      } else if (!error.response) {
        setMessage(
          'Unable to connect to the server. Please check your connection and try again.'
        )
      } else {
        setMessage(
          error.response.data?.message ||
          'Unable to log in. Please try again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }
  return (
    <Container className="py-5">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: '450px' }}>
        <Card.Body className="p-4">
          <h2 className="text-center mb-4">Login</h2>
          {message && (
            <Alert variant="danger">{message}</Alert>
          )}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="loginEmail">
              <Form.Label>Username or Email</Form.Label>
              <Form.Control
                type="text"
                name="email"
                placeholder="Enter your username or email"
                value={form.email}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="loginPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button
              variant="primary"
              type="submit"
              className="w-100"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </Form>
          <p className="text-center mt-3 mb-0">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  )
}
export default Login