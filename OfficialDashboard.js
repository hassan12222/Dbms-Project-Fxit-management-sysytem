// src/pages/OfficialDashboard.js - FINAL 100% WORKING + DELETE BUTTON
import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Badge, Button, Modal, Form, Spinner, Alert 
} from 'react-bootstrap';
import { FaTools, FaMapMarkerAlt, FaTrashAlt } from 'react-icons/fa';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const OfficialDashboard = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [officials, setOfficials] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [formData, setFormData] = useState({
    status: 'Pending',
    officialId: '',
    workDetails: '',
    resourceId: '',
    quantityUsed: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!user || user.role !== 'official') {
      navigate('/official-login');
      return;
    }

    const fetchData = async () => {
      try {
        const headers = { headers: { 'user': JSON.stringify(user) } };
        const [cRes, oRes, rRes] = await Promise.all([
          axios.get('http://localhost:5000/api/complaints/all', headers),
          axios.get('http://localhost:5000/api/officials'),
          axios.get('http://localhost:5000/api/resources')
        ]);
        setComplaints(cRes.data || []);
        setOfficials(oRes.data || []);
        setResources(rRes.data || []);
      } catch (err) {
        alert('Failed to load data. Is backend running?');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

  const handleProcess = (complaint) => {
    setSelectedComplaint(complaint);
    setFormData({
      status: complaint.Status || 'Pending',
      officialId: '',
      workDetails: '',
      resourceId: '',
      quantityUsed: ''
    });
    setShowModal(true);
  };

  // FIXED: SAFE & WORKING SAVE FUNCTION
  const handleSave = async () => {
    if (!selectedComplaint) return;

    try {
      const headers = { headers: { 'user': JSON.stringify(user) } };
      let workOrderId = null;

      // Update status
      if (formData.status && formData.status !== selectedComplaint.Status) {
        await axios.put(
          `http://localhost:5000/api/complaints/${selectedComplaint.ComplaintID}/status`,
          { status: formData.status },
          headers
        );
      }

      // Create Work Order
      if (formData.officialId && formData.workDetails.trim()) {
        const res = await axios.post('http://localhost:5000/api/workorders', {
          complaintId: selectedComplaint.ComplaintID,
          officialId: Number(formData.officialId),
          workDetails: formData.workDetails
        }, headers);
        workOrderId = res.data.workOrderId;
      }

      // Allocate Resource
      if (workOrderId && formData.resourceId && formData.quantityUsed > 0) {
        await axios.post(`http://localhost:5000/api/workorders/${workOrderId}/resources`, {
          resourceId: Number(formData.resourceId),
          quantityUsed: Number(formData.quantityUsed)
        }, headers);
      }

      alert('Complaint processed successfully!');
      setShowModal(false);
      window.location.reload();

    } catch (err) {
      alert('Error: ' + (err.response?.data?.message || 'Failed'));
    }
  };

  // DELETE COMPLAINT FUNCTION (OFFICIAL CAN DELETE ANYTIME)
  const handleDelete = async (complaintId) => {
    if (!window.confirm('Delete this complaint permanently? This cannot be undone.')) return;

    try {
      await axios.delete(`http://localhost:5000/api/complaints/${complaintId}`, {
        headers: { 'user': JSON.stringify(user) }
      });
      setComplaints(prev => prev.filter(c => c.ComplaintID !== complaintId));
      alert('Complaint deleted successfully!');
    } catch (err) {
      alert('Failed to delete complaint');
    }
  };

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === 'resolved') return <Badge bg="success" className="fs-6">Resolved</Badge>;
    if (s === 'in progress') return <Badge bg="warning" className="fs-6">In Progress</Badge>;
    if (s === 'rejected') return <Badge bg="danger" className="fs-6">Rejected</Badge>;
    return <Badge bg="info" className="fs-6">Pending</Badge>;
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <Spinner animation="border" variant="primary" size="lg" />
      </div>
    );
  }

  return (
    <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh' }}>
      <Container className="py-5">
        <div className="text-center text-white mb-5">
          <h1 className="display-4 fw-bold">Official Control Panel</h1>
          <p className="lead">
            Welcome, <strong>{user.FullName}</strong> ({user.Designation})
          </p>
        </div>

        <Row className="g-4">
          {complaints.length === 0 ? (
            <Col>
              <Alert variant="info" className="text-center">
                <h4>No complaints found</h4>
              </Alert>
            </Col>
          ) : (
            complaints.map((c) => (
              <Col md={6} lg={4} key={c.ComplaintID}>
                <Card className="h-100 shadow-lg border-0 rounded-3">
                  <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">{c.ComplaintType}</h5>
                    {getStatusBadge(c.Status)}
                  </Card.Header>
                  <Card.Body>
                    <p className="mb-1"><strong>Citizen:</strong> {c.CitizenName || 'Unknown'}</p>
                    <p className="mb-1"><FaMapMarkerAlt className="text-danger" /> {c.AreaName}, {c.City}</p>
                    <p className="text-muted mb-3">{c.Description}</p>
                    {c.FilePath && (
                      <img
                        src={`http://localhost:5000${c.FilePath}`}
                        alt="Issue"
                        className="img-fluid rounded mb-3"
                        style={{ maxHeight: '180px', objectFit: 'cover' }}
                      />
                    )}
                    <small className="text-muted d-block mb-3">
                      Filed: {new Date(c.ComplaintDate).toLocaleDateString()}
                    </small>

                    <Button 
                      variant="primary" 
                      className="w-100 mb-2"
                      onClick={() => handleProcess(c)}
                    >
                      <FaTools className="me-2" /> Process Complaint
                    </Button>

                    <Button 
                      variant="danger" 
                      className="w-100"
                      onClick={() => handleDelete(c.ComplaintID)}
                    >
                      <FaTrashAlt className="me-2" /> Delete Complaint
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))
          )}
        </Row>

        {/* PROCESS MODAL */}
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
          <Modal.Header closeButton className="bg-primary text-white">
            <Modal.Title>Process Complaint #{selectedComplaint?.ComplaintID}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Status</Form.Label>
                    <Form.Select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                      <option>Rejected</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Assign Officer</Form.Label>
                    <Form.Select value={formData.officialId} onChange={e => setFormData({...formData, officialId: e.target.value})}>
                      <option value="">Select Officer</option>
                      {officials.map(o => (
                        <option key={o.OfficialID} value={o.OfficialID}>
                          {o.FullName} ({o.Designation})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mt-3">
                <Form.Label>Work Details</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={formData.workDetails}
                  onChange={e => setFormData({...formData, workDetails: e.target.value})}
                  placeholder="Describe the work..."
                />
              </Form.Group>

              <Row className="mt-3 g-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Resource</Form.Label>
                    <Form.Select value={formData.resourceId} onChange={e => setFormData({...formData, resourceId: e.target.value})}>
                      <option value="">None</option>
                      {resources.map(r => (
                        <option key={r.ResourceID} value={r.ResourceID}>
                          {r.ResourceName} ({r.ResourceType})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Quantity</Form.Label>
                    <Form.Control
                      type="number"
                      value={formData.quantityUsed}
                      onChange={e => setFormData({...formData, quantityUsed: e.target.value})}
                      min="1"
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="success" onClick={handleSave}>Save & Process</Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
};

export default OfficialDashboard;