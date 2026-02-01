// src/pages/Login.js
import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { FaEnvelope, FaLock, FaTools } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios'; // Direct axios - no proxy, no errors

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/citizens/login', formData);
      
      // Save token or user data (adjust based on your backend response)
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      // Redirect based on role or default to citizen dashboard
      navigate('/dashboard');
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Invalid email or password' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg min-vh-100 d-flex align-items-center py-5">
      <Container className="d-flex justify-content-center">
        <Card className="shadow-lg border-0" style={{ maxWidth: '420px', width: '100%' }}>
          <Card.Body className="p-5">
            {/* Logo & Welcome */}
            <div className="text-center mb-5">
              <div className="logo-circle mx-auto mb-4">
                <FaTools size={45} className="text-white" />
              </div>
              <h2 className="fw-bold text-primary">Welcome Back!</h2>
              <p className="text-muted">Log in to continue fixing your city</p>
            </div>

            {/* Error Alert */}
            {errors.submit && <Alert variant="danger">{errors.submit}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <Form.Label className="fw-semibold">
                  <FaEnvelope className="me-2 text-primary" />
                  Email Address
                </Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  size="lg"
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label className="fw-semibold">
                  <FaLock className="me-2 text-primary" />
                  Password
                </Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  size="lg"
                />
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 py-3 fw-bold shadow login-btn"
                disabled={loading}
                size="lg"
              >
                {loading ? 'Signing In...' : 'Login as Citizen'}
              </Button>
            </Form>

            <div className="text-center mt-4">
              <p className="text-muted mb-2">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary fw-bold text-decoration-none">
                  Register here
                </Link>
              </p>
              <small className="text-muted">
                <Link to="/forgot-password" className="text-decoration-none">
                  Forgot password?
                </Link>
              </small>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default Login;