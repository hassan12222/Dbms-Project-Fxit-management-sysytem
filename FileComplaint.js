// src/pages/FileComplaint.js - FINAL 100% WORKING VERSION
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Alert, Card, Spinner } from 'react-bootstrap';
import { FaExclamationCircle, FaTools, FaPaperPlane, FaCheckCircle, FaMapMarkerAlt, FaUpload } from 'react-icons/fa';
import axios from 'axios';
import './FileComplaint.css';

const FileComplaint = () => {
  const [formData, setFormData] = useState({
    complaintType: '',
    description: '',
    priority: 'Medium',
    departmentId: '',
    locationId: '',
    media: null
  });

  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, locRes] = await Promise.all([
          axios.get('http://localhost:5000/api/departments'),
          axios.get('http://localhost:5000/api/locations')
        ]);
        setDepartments(deptRes.data || []);
        setLocations(locRes.data || []);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to load departments/locations. Is backend running?');
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData(prev => ({ ...prev, media: file || null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const form = new FormData();
      form.append('complaintType', formData.complaintType);
      form.append('description', formData.description);
      form.append('priority', formData.priority);
      form.append('departmentId', formData.departmentId);
      form.append('locationId', formData.locationId);
      if (formData.media) form.append('media', formData.media);

      const user = JSON.parse(localStorage.getItem('user') || '{}');

      if (!user?.CitizenID) {
        setError('Please login again');
        setLoading(false);
        return;
      }

      await axios.post('http://localhost:5000/api/complaints', form, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'user': JSON.stringify(user)
        }
      });

      setSuccess(true);
      setFormData({
        complaintType: '',
        description: '',
        priority: 'Medium',
        departmentId: '',
        locationId: '',
        media: null
      });
      e.target.reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to file complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="filecomplaint-container">
      <div className="filecomplaint-overlay">
        <Container className="py-5">
          <Row className="justify-content-center">
            <Col lg={8}>
              <div className="text-center mb-5">
                <div className="logo-circle-large mx-auto mb-4">
                  <FaTools size={60} className="text-white" />
                </div>
                <h1 className="display-4 fw-bold text-white text-shadow">
                  File a New <span className="text-primary">Complaint</span>
                </h1>
                <p className="lead text-white opacity-90">
                  Report roads, water, electricity, garbage, or any civic issue instantly
                </p>
              </div>

              <Card className="shadow-lg border-0">
                <Card.Body className="p-5">

                  {success && (
                    <Alert variant="success" className="d-flex align-items-center">
                      <FaCheckCircle className="me-2" size={24} />
                      Complaint filed successfully! We are on it.
                    </Alert>
                  )}
                  {error && <Alert variant="danger">{error}</Alert>}

                  <Form onSubmit={handleSubmit}>
                    <Row className="g-4">
                      <Col md={12}>
                        <Form.Group>
                          <Form.Label className="text-primary fw-bold">
                            <FaExclamationCircle className="me-2" />Complaint Type
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="complaintType"
                            value={formData.complaintType}
                            onChange={handleChange}
                            placeholder="e.g., Broken Street Light"
                            required
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="text-primary fw-bold">Department</Form.Label>
                          <Form.Select name="departmentId" value={formData.departmentId} onChange={handleChange} required>
                            <option value="">Choose Department</option>
                            {departments.map(d => (
                              <option key={d.DepartmentID} value={d.DepartmentID}>
                                {d.DepartmentName} ({d.Type})
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="text-primary fw-bold">
                            <FaMapMarkerAlt className="me-2" />Location
                          </Form.Label>
                          <Form.Select name="locationId" value={formData.locationId} onChange={handleChange} required>
                            <option value="">Select Area</option>
                            {locations.map(l => (
                              <option key={l.LocationID} value={l.LocationID}>
                                {l.AreaName}, {l.City}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      <Col md={12}>
                        <Form.Group>
                          <Form.Label className="text-primary fw-bold">Description</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={4}
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the issue in detail..."
                            required
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="text-primary fw-bold">Priority Level</Form.Label>
                          <Form.Select name="priority" value={formData.priority} onChange={handleChange}>
                            <option value="Low">Low - Not Urgent</option>
                            <option value="Medium">Medium - Within a Week</option>
                            <option value="High">High - Emergency</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="text-primary fw-bold">
                            <FaUpload className="me-2" />Upload Photo (Optional)
                          </Form.Label>
                          <Form.Control type="file" accept="image/*" onChange={handleFileChange} />
                          {formData.media && (
                            <small className="text-success d-block mt-2">
                              Selected: {formData.media.name}
                            </small>
                          )}
                        </Form.Group>
                      </Col>

                      <Col md={12} className="text-center">
                        <Button
                          variant="primary"
                          type="submit"
                          size="lg"
                          disabled={loading}
                          className="px-5 py-3 shadow-lg"
                        >
                          {loading ? (
                            <>
                              <Spinner animation="border" size="sm" className="me-2" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <FaPaperPlane className="me-2" />
                              Submit Complaint
                            </>
                          )}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default FileComplaint;