import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Container, Card, Form, Button, Alert, Row, Col, Spinner } from 'react-bootstrap'
import api from '../services/api.js'

function EditEmployee() {
  const { id } = useParams()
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
  const [currentPicture, setCurrentPicture] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  //release previous image preview
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])
  //load selected employee info
  useEffect(() => {
    async function fetchEmployee() {
      try {
        const response = await api.get(`/emp/employees/${id}`)
        const employee = response.data
        setForm({
          first_name: employee.first_name,
          last_name: employee.last_name,
          email: employee.email,
          position: employee.position,
          salary: employee.salary,
          date_of_joining: employee.date_of_joining?.slice(0, 10) || '',
          department: employee.department
        })
        setCurrentPicture(employee.profile_picture)
        setLoadError(false)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load employee information.'
        )
        setLoadError(true)
      } finally {
        setLoading(false)
      }
    }
    fetchEmployee()
  }, [id])
  //update employee info
  function handleChange(e) {
    const { name, value } = e.target
    setForm({
      ...form,
      [name]: value
    })
  }
  //save a new profile picture
  function handlePictureChange(e) {
    const file = e.target.files[0] || null
    setError('')
    if (!file) {
      setProfilePicture(null)
      setPreviewUrl(null)
      return
    }
    //restrict file tpyes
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
    //restrict file size
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile picture must be 2 MB or smaller.')
      setProfilePicture(null)
      setPreviewUrl(null)
      e.target.value = ''
      return
    }
    setProfilePicture(file)
    //preview picture
    setPreviewUrl(URL.createObjectURL(file))
  }
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (profilePicture && profilePicture.size > 2 * 1024 * 1024) {
      setError('Profile picture must be 2 MB or smaller.')
      return
    }
    const formData = new FormData()
    for (const [key, value] of Object.entries(form)) {
      formData.append(key, value)
    }
    //replace the picture only if a new one is selected
    if (profilePicture) {
      formData.append('profile_picture', profilePicture)
    }
    setSaving(true)
    try {
      await api.put(`/emp/employees/${id}`, formData)
      //go to details after updating
      navigate(`/employees/${id}`)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update employee. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Loading employee information...</p>
      </Container>
    )
  }
  //dont display editing if employee cant be loaded
  if (loadError) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
        <Button
          variant="secondary"
          onClick={() => navigate('/employees')}
        >
          Back to Employees
        </Button>
      </Container>
    )
  }
  return (
    <Container className="py-5">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: '750px' }}>
        <Card.Body className="p-4">
          <h2 className="mb-4">Edit Employee</h2>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="editFirstName">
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
                <Form.Group className="mb-3" controlId="editLastName">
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
            <Form.Group className="mb-3" controlId="editEmail">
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
                <Form.Group className="mb-3" controlId="editPosition">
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
                <Form.Group className="mb-3" controlId="editDepartment">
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
                <Form.Group className="mb-3" controlId="editSalary">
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
                <Form.Group className="mb-3" controlId="editJoiningDate">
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
            <Form.Group className="mb-4" controlId="editProfilePicture">
              <Form.Label>Profile Picture (Optional)</Form.Label>
              {currentPicture && (
                <div className="mb-3">
                  <img
                    src={
                      new URL(
                        currentPicture,
                        import.meta.env.VITE_API_URL
                      ).href
                    }
                    alt="Current profile"
                    width="100"
                    height="100"
                    className="rounded-circle object-fit-cover"
                  />
                  <p className="text-muted mt-2 mb-0">
                    Current profile picture
                  </p>
                </div>
              )}
              <Form.Control
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePictureChange}
              />
              <Form.Text className="text-muted">
                Leave empty to keep the current picture.
                JPG, PNG, WebP or GIF. Maximum size: 2 MB.
              </Form.Text>
              {/*show the picture before uploading*/}
              {previewUrl && (
                <div className="mt-3">
                  <Form.Label>New Picture Preview</Form.Label>
                  <div>
                    <img
                      src={previewUrl}
                      alt="Selected replacement profile preview"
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
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                as={Link}
                to={`/employees/${id}`}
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
export default EditEmployee