import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap'
import api from '../services/api.js'

function AddEmployee() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    position: '',
    salary: '',
    date_of_joining: '',
    department: ''
  })
  const [profilePicture, setProfilePicture] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  //release the previous image preview
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])
  //update employeeinfo
  function handleChange(e) {
    const { name, value } = e.target

    setForm({
      ...form,
      [name]: value
    })
  }
  //save profile pic
  function handlePictureChange(e) {
    const file = e.target.files[0] || null
    setError('')
    //remove picture if user removes it 
    if (!file) {
      setProfilePicture(null)
      setPreviewUrl(null)
      return
    }
    //restrict file types
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif'
    ]
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG, WebP or GIF image.')
      setProfilePicture(null)
      setPreviewUrl(null)
      e.target.value = ''
      return
    }
    //limit size
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile picture must be 2 MB or smaller.')
      setProfilePicture(null)
      setPreviewUrl(null)
      e.target.value = ''
      return
    }
    setProfilePicture(file)
    //create picture preview
    setPreviewUrl(URL.createObjectURL(file))
  }
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    //check size
    if (profilePicture && profilePicture.size > 2 * 1024 * 1024) {
      setError('Profile picture must be 2 MB or smaller.')
      return
    }
    const formData = new FormData()
    for (const [key, value] of Object.entries(form)) {
      formData.append(key, value)
    }
    if (profilePicture) {
      formData.append('profile_picture', profilePicture)
    }
    setLoading(true)
    try {
      await api.post('/emp/employees', formData)
      //return employee list
      navigate('/employees')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create employee. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }
  return (
    <Container className="py-5">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: '750px' }}>
        <Card.Body className="p-4">
          <h2 className="mb-4">Add Employee</h2>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="firstName">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="lastName">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3" controlId="employeeEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="position">
                  <Form.Label>Position</Form.Label>
                  <Form.Control
                    type="text"
                    name="position"
                    value={form.position}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="department">
                  <Form.Label>Department</Form.Label>
                  <Form.Control
                    type="text"
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="salary">
                  <Form.Label>Salary</Form.Label>
                  <Form.Control
                    type="number"
                    name="salary"
                    value={form.salary}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="joiningDate">
                  <Form.Label>Date of Joining</Form.Label>
                  <Form.Control
                    type="date"
                    name="date_of_joining"
                    value={form.date_of_joining}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-4" controlId="profilePicture">
              <Form.Label>Profile Picture (Optional)</Form.Label>
              <Form.Control
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePictureChange}
              />
              <Form.Text className="text-muted">
                JPG, PNG, WebP or GIF. Maximum size: 2 MB.
              </Form.Text>
              {/*display selected image before uploading*/}
              {previewUrl && (
                <div className="mt-3">
                  <Form.Label>Picture Preview</Form.Label>
                  <div>
                    <img
                      src={previewUrl}
                      alt="Selected employee profile preview"
                      className="rounded border"
                      style={{
                        maxWidth: '200px',
                        maxHeight: '200px',
                        objectFit: 'cover'
                      }}
                    />
                  </div>
                </div>
              )}
            </Form.Group>
            <div className="d-flex gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Add Employee'}
              </Button>
              <Button
                as={Link}
                to="/employees"
                variant="secondary"
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  )
}
export default AddEmployee