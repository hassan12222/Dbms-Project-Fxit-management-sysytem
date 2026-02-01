// src/components/Navbar.js - FINAL 100% WORKING VERSION WITH ROLE-BASED ACCESS
import React from 'react';
import { Navbar as BSNavbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

export default function AppNavbar() {
  const navigate = useNavigate();
  
  // Get current logged-in user
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
    window.location.reload(); // Refresh to update navbar
  };

  // Check if user is logged in as Citizen
  const isCitizen = user?.CitizenID;

  // Check if user is logged in as Official
  const isOfficial = user?.role === 'official' || user?.OfficialID;

  return (
    <BSNavbar bg="dark" variant="dark" expand="lg" sticky="top" className="shadow-sm">
      <Container>
        <BSNavbar.Brand as={Link} to="/" className="fw-bold fs-3">
          FixIT – Complaint System
        </BSNavbar.Brand>

        <BSNavbar.Toggle aria-controls="navbar-nav" />
        <BSNavbar.Collapse id="navbar-nav">
          <Nav className="ms-auto align-items-center gap-2">

            {/* Always show Home */}
            <Nav.Link as={Link} to="/" className="text-white">
              Home
            </Nav.Link>

            {/* IF NO ONE IS LOGGED IN */}
            {!isCitizen && !isOfficial && (
              <>
                <Nav.Link as={Link} to="/login" className="text-white">
                  Citizen Login
                </Nav.Link>
                <Nav.Link as={Link} to="/official-login" className="text-white">
                  Official Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register" className="text-white">
                  Register
                </Nav.Link>
              </>
            )}

            {/* IF CITIZEN IS LOGGED IN */}
            {isCitizen && (
              <>
                <Nav.Link as={Link} to="/file-complaint" className="text-white">
                  File Complaint
                </Nav.Link>
                <Nav.Link as={Link} to="/dashboard" className="text-white">
                  My Dashboard
                </Nav.Link>
                <span className="text-white-50 mx-2">|</span>
                <span className="text-info fw-bold me-3">
                  Hello, {user.FullName || 'Citizen'}!
                </span>
              </>
            )}

            {/* IF OFFICIAL IS LOGGED IN */}
            {isOfficial && (
              <>
                <Nav.Link as={Link} to="/official-dashboard" className="text-warning fw-bold">
                  Official Panel
                </Nav.Link>
                <span className="text-white-50 mx-2">|</span>
                <span className="text-success fw-bold me-3">
                  {user.FullName} ({user.Designation || 'Official'})
                </span>
              </>
            )}

            {/* LOGOUT BUTTON - ONLY WHEN LOGGED IN */}
            {(isCitizen || isOfficial) && (
              <Button
                variant="outline-danger"
                size="sm"
                onClick={handleLogout}
                className="ms-3"
              >
                Logout
              </Button>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}