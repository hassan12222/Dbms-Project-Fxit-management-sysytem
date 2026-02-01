// src/pages/OfficialLogin.js
import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { FaEnvelope, FaLock, FaTools } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const OfficialLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('http://localhost:5000/api/officials/login', formData);
      
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/official-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg min-vh-100 d-flex align-items-center py-5">
      <Container className="d-flex justify-content-center">
        <Card className="shadow-lg border-0" style={{ maxWidth: '420px', width: '100%' }}>
          <Card.Body className="p-5">
            <div className="text-center mb-5">
              <div className="logo-circle mx-auto mb-4">
                <FaTools size={45} className="text-white" />
              </div>
              <h2 className="fw-bold text-primary">Official Login</h2>
              <p className="text-muted">Access to manage complaints</p>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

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
                  placeholder="you@fixit.pk"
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
                {loading ? 'Signing In...' : 'Login as Official'}
              </Button>
            </Form>

            <div className="text-center mt-4">
              <p className="text-muted mb-2">
                Citizen? <Link to="/login" className="text-primary fw-bold text-decoration-none">Login here</Link>
              </p>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default OfficialLogin;