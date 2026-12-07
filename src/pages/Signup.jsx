import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import api from '../services/api.js'
function Signup() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  //update forum values
  function handleChange(e) {
    const { name, value } = e.target
    setForm({
      ...form,
      [name]: value
    })
  }
  //register new user to backend
  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setSuccess(false)
    //confirm if both passwords match
    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }
    if (form.password.length < 8) {
      setMessage('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    try {
      await api.post('/user/signup', {
        username: form.username,
        email: form.email,
        password: form.password
      })
      setSuccess(true)
      setMessage('Account created successfully! You can now log in.')
      setForm({
        ...form,
        password: '',
        confirmPassword: ''
      })
    } catch (error) {
      if (error.response?.status === 400) {
        setMessage(
          'Invalid registration information. Please check your username, email and password.'
        )
      } else if (error.response?.status === 409) {
        setMessage(
          error.response.data?.message ||
          'This username or email is already registered.'
        )
      } else if (error.response?.status === 429) {
        setMessage(
          'Too many registration attempts. Please wait a few minutes and try again.'
        )
      } else if (!error.response) {
        setMessage(
          'Unable to connect to the server. Please check your connection and try again.'
        )
      } else {
        setMessage(
          error.response.data?.message ||
          'Unable to create account. Please try again.'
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
          <h2 className="text-center mb-4">Sign Up</h2>
          {message && (
            <Alert variant={success ? 'success' : 'danger'}>
              {message}
            </Alert>
          )}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="signupUsername">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                name="username"
                placeholder="Enter your username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signupEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signupPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                placeholder="Enter a password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signupConfirmPassword">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={form.confirmPassword}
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
              {loading ? 'Creating account...' : 'Sign Up'}
            </Button>
          </Form>
          <p className="text-center mt-3 mb-0">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  )
}
export default Signup