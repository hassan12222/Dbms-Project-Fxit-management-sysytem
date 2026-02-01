// src/pages/Home.js
import React from 'react';
import { Container, Button, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaTools, FaUserPlus, FaSignInAlt } from 'react-icons/fa';
import './Home.css'; // We'll create this CSS file next

export default function Home() {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <Container className="home-content d-flex flex-column justify-content-center min-vh-100">
        <Row className="text-center">
          <Col>
            {/* FixIT Logo + Title */}
            <div className="logo-wrapper mb-4">
              <div className="logo-icon">
                <FaTools size={80} />
              </div>
            </div>

            <h1 className="main-title">
              Fix<span className="text-primary">IT</span>
            </h1>
            <p className="subtitle mt-3">
              Citizen Complaint Management System
            </p>
            <p className="description text-muted max-w-600 mx-auto">
              Report issues in your community instantly. Track progress in real-time. 
              Get things fixed faster with FixIT — your voice matters!
            </p>

            {/* Action Buttons */}
            <div className="buttons-group mt-5">
              <Button
                as={Link}
                to="/register"
                size="lg"
                variant="primary"
                className="me-md-4 mb-3 mb-md-0 px-5 py-3 shadow-lg btn-animate"
              >
                <FaUserPlus className="me-2" />
                Register as Citizen
              </Button>

              <Button
                as={Link}
                to="/login"
                size="lg"
                variant="outline-light"
                className="px-5 py-3 shadow-lg btn-animate"
              >
                <FaSignInAlt className="me-2" />
                Login
              </Button>
            </div>

            {/* Optional Tagline */}
            <p className="tagline mt-5 text-white opacity-75">
              One Complaint. Real Change. Powered by FixIT.
            </p>
          </Col>
        </Row>
      </Container>
    </div>
  );
}