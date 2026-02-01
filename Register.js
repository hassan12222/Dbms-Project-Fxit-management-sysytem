// src/pages/Register.js
import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaLock, 
  FaCity, 
  FaIdCard, 
  FaTools 
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cnic: '',
    password: '',
    confirmPassword: '',
    city: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) newErrors.name = 'Full name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone) newErrors.phone = 'Phone number is required';

    const cnicClean = formData.cnic.replace(/[-\s]/g, '');
    if (!formData.cnic) {
      newErrors.cnic = 'CNIC is required';
    } else if (cnicClean.length !== 13 || !/^\d{13}$/.test(cnicClean)) {
      newErrors.cnic = 'CNIC must be 13 digits';
    } else if (!/^\d{5}-\d{7}-\d$/.test(formData.cnic.trim())) {
      newErrors.cnic = 'Invalid format. Use: 35202-1234567-8';
    }

    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/citizens/register', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        cnic: formData.cnic.replace(/[-\s]/g, ''),
        password: formData.password,
        city: formData.city
      });

      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Registration failed. Try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-bg min-vh-100 d-flex align-items-center py-5">
      <Container className="d-flex justify-content-center">
        <Card className="shadow-lg border-0" style={{ maxWidth: '480px', width: '100%' }}>
          <Card.Body className="p-5">
            <div className="text-center mb-4">
              <div className="logo-circle mx-auto mb-3">
                <FaTools size={40} className="text-white" />
              </div>
              <h2 className="fw-bold text-primary">Create Account</h2>
              <p className="text-muted">Join FixIT – Report & Resolve Issues Faster!</p>
            </div>

            {success && (
              <Alert variant="success" className="text-center">
                Registered successfully! Redirecting to login...
              </Alert>
            )}

            {errors.submit && <Alert variant="danger">{errors.submit}</Alert>}

            <Form onSubmit={handleSubmit}>
              {/* Your beautiful form - unchanged */}
              <Form.Group className="mb-3">
                <Form.Label><FaUser className="me-2 text-primary" />Full Name</Form.Label>
                <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your full name" isInvalid={!!errors.name} />
                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label><FaEnvelope className="me-2 text-primary" />Email Address</Form.Label>
                <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" isInvalid={!!errors.email} />
                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label><FaPhone className="me-2 text-primary" />Phone Number</Form.Label>
                <Form.Control type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="0300-1234567" isInvalid={!!errors.phone} />
                <Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label><FaIdCard className="me-2 text-primary" />CNIC <span className="text-danger">*</span></Form.Label>
                <Form.Control type="text" name="cnic" value={formData.cnic} onChange={handleChange} placeholder="35202-1234567-8" maxLength="15" required isInvalid={!!errors.cnic} />
                <Form.Text className="text-muted">Required format: 35202-1234567-8</Form.Text>
                <Form.Control.Feedback type="invalid">{errors.cnic}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label><FaCity className="me-2 text-primary" />City</Form.Label>
                <Form.Control type="text" name="city" value={formData.city} onChange={handleChange} placeholder="e.g., Karachi, Lahore" isInvalid={!!errors.city} />
                <Form.Control.Feedback type="invalid">{errors.city}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label><FaLock className="me-2 text-primary" />Password</Form.Label>
                <Form.Control type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" isInvalid={!!errors.password} />
                <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label><FaLock className="me-2 text-primary" />Confirm Password</Form.Label>
                <Form.Control type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-type password" isInvalid={!!errors.confirmPassword} />
                <Form.Control.Feedback type="invalid">{errors.confirmPassword}</Form.Control.Feedback>
              </Form.Group>

              <Button variant="primary" type="submit" className="w-100 py-3 fw-bold shadow" disabled={loading} size="lg">
                {loading ? 'Creating Account...' : 'Register as Citizen'}
              </Button>
            </Form>

            <div className="text-center mt-4">
              <p className="text-muted">
                Already have an account? <Link to="/login" className="text-primary fw-bold text-decoration-none">Login here</Link>
              </p>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default Register;