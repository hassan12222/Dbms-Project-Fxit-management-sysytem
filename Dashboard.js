// src/pages/Dashboard.js - GOD LEVEL CITIZEN DASHBOARD
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Container, Row, Col, Card, Button, Badge, Form, InputGroup, ProgressBar } from 'react-bootstrap';
import { 
  FaSearch, FaFileAlt, FaMapMarkerAlt, FaTrashAlt, FaFire, 
  FaTools, FaCheckCircle, FaClock, FaUser 
} from 'react-icons/fa';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!user.CitizenID) { navigate('/login'); return; }

    axios.get('http://localhost:5000/api/complaints/my-complaints', {
      headers: { 'user': JSON.stringify(user) }
    }).then(res => {
      const data = res.data || [];
      setComplaints(data);
      setFiltered(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    setFiltered(complaints.filter(c =>
      c.ComplaintType?.toLowerCase().includes(term) ||
      c.Description?.toLowerCase().includes(term) ||
      c.AreaName?.toLowerCase().includes(term) ||
      c.City?.toLowerCase().includes(term)
    ));
  }, [search, complaints]);

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.Status?.toLowerCase() === 'pending').length,
    progress: complaints.filter(c => c.Status?.toLowerCase().includes('progress')).length,
    resolved: complaints.filter(c => c.Status?.toLowerCase() === 'resolved').length
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Permanently cancel this complaint?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/complaints/${id}`, {
        headers: { 'user': JSON.stringify(user) }
      });
      setComplaints(prev => prev.filter(c => c.ComplaintID !== id));
      alert('Complaint cancelled!');
    } catch { alert('Cannot cancel'); }
  };

  if (loading) return (
    <div className="min-vh-100 bg-gradient d-flex align-items-center justify-content-center">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
        <FaTools size={80} className="text-primary" />
      </motion.div>
    </div>
  );

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Animated Header */}
      <motion.div 
        initial={{ y: -100 }} 
        animate={{ y: 0 }} 
        className="bg-dark text-white py-5 shadow-lg"
      >
        <Container>
          <Row className="align-items-center">
            <Col>
              <motion.h1 
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                className="display-4 fw-bold"
              >
                FixIT <span className="text-warning">Citizen Portal</span>
              </motion.h1>
            </Col>
            <Col className="text-end">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 }}>
                <FaUser size={40} className="text-warning" />
                <p className="fs-5 mb-0">{user.FullName}</p>
              </motion.div>
            </Col>
          </Row>
        </Container>
      </motion.div>

      <Container className="py-5">
        {/* Animated Stats */}
        <Row className="mb-5 g-4">
          {[
            { icon: FaFire, label: 'Total', value: stats.total, color: 'danger' },
            { icon: FaClock, label: 'Pending', value: stats.pending, color: 'warning' },
            { icon: FaTools, label: 'In Progress', value: stats.progress, color: 'info' },
            { icon: FaCheckCircle, label: 'Resolved', value: stats.resolved, color: 'success' }
          ].map((stat, i) => (
            <Col md={3} key={i}>
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.2 }}
              >
                <Card className="text-center border-0 shadow-lg h-100 bg-white text-dark">
                  <Card.Body>
                    <stat.icon size={50} className={`text-${stat.color} mb-3`} />
                    <h2 className={`fw-bold text-${stat.color}`}>{stat.value}</h2>
                    <p className="fw-bold">{stat.label}</p>
                  </Card.Body>
                </Card>
              </motion.div>
              </Col>
          ))}
        </Row>

        {/* Search + New Complaint */}
        <Row className="mb-5">
          <Col lg={8} className="mx-auto">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
              <InputGroup size="lg" className="shadow-lg">
                <InputGroup.Text className="bg-primary text-white">
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search your complaints instantly..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="border-0 shadow-none"
                />
              </InputGroup>
            </motion.div>
          </Col>
          <Col lg={4} className="text-end">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" variant="warning" onClick={() => navigate('/file-complaint')}>
                <FaFileAlt className="me-2" /> New Complaint
              </Button>
            </motion.div>
          </Col>
        </Row>

        {/* Animated Complaint Cards */}
        <AnimatePresence>
          <Row className="g-4">
            {filtered.map((c, index) => (
              <Col lg={4} md={6} key={c.ComplaintID}>
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10, scale: 1.03 }}
                >
                  <Card className="h-100 border-0 shadow-xl overflow-hidden">
                    <div className={`p-3 text-white ${c.Status === 'Pending' ? 'bg-gradient-warning' : 'bg-gradient-success'}`}>
                      <div className="d-flex justify-content-between">
                        <h5 className="fw-bold">{c.ComplaintType}</h5>
                        <Badge bg="light" text="dark">{c.Status}</Badge>
                      </div>
                    </div>
                    <Card.Body>
                      <p><FaMapMarkerAlt className="text-danger" /> {c.AreaName}, {c.City}</p>
                      <p className="text-muted">{c.Description}</p>
                      {c.FilePath && (
                        <motion.img
                          whileHover={{ scale: 1.05 }}
                          src={`http://localhost:5000${c.FilePath}`}
                          className="img-fluid rounded shadow"
                          style={{ maxHeight: '200px', objectFit: 'cover' }}
                        />
                      )}
                      <small className="text-muted">
                        Filed: {new Date(c.ComplaintDate).toLocaleDateString()}
                      </small>

                      {c.Status === 'Pending' && (
                        <motion.div whileHover={{ scale: 1.05 }} className="mt-3">
                          <Button
                            variant="outline-danger"
                            className="w-100"
                            onClick={() => handleCancel(c.ComplaintID)}
                          >
                            <FaTrashAlt className="me-2" /> Cancel Complaint
                          </Button>
                        </motion.div>
                      )}
                    </Card.Body>
                  </Card>
                </motion.div>
              </Col>
            ))}
          </Row>
        </AnimatePresence>
      </Container>
    </div>
  );
};

export default Dashboard;