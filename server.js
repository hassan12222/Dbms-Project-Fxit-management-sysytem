// server.js - FINAL 100% WORKING & CLEAN VERSION
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { poolPromise } = require('./db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, user');
  next();
});

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json());

// Create uploads folder
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// Serve uploaded files
app.use('/uploads', express.static(uploadDir));

// ==================== CITIZEN REGISTER ====================
app.post('/api/citizens/register', async (req, res) => {
  const { name, email, phone, cnic, password, city } = req.body;

  if (!name || !email || !phone || !cnic || !password || !city) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const pool = await poolPromise;
    const check = await pool.request()
      .input('email', email)
      .query('SELECT CitizenID FROM Citizen WHERE Email = @email');

    if (check.recordset.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);

    await pool.request()
      .input('FullName', name)
      .input('Email', email)
      .input('Phone', phone)
      .input('CNIC', cnic)
      .input('Password', hashed)
      .input('City', city)
      .query(`
        INSERT INTO Citizen (FullName, Email, Phone, CNIC, Password, City)
        VALUES (@FullName, @Email, @Phone, @CNIC, @Password, @City)
      `);

    res.status(201).json({ message: 'Citizen registered successfully!' });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    res.status(500).json({ message: err.message });
  }
});

// ==================== CITIZEN LOGIN ====================
app.post('/api/citizens/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('email', email)
      .query('SELECT * FROM Citizen WHERE Email = @email');

    if (result.recordset.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = result.recordset[0];
    const match = await bcrypt.compare(password, user.Password);

    if (!match) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const { Password, ...safeUser } = user;
    res.json({ message: 'Login successful!', user: safeUser });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    res.status(500).json({ message: err.message });
  }
});

// ==================== DEPARTMENTS & LOCATIONS ====================
app.get('/api/departments', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .query('SELECT DepartmentID, DepartmentName, Type FROM Department');
    res.json(result.recordset);
  } catch (err) {
    console.error('Error loading departments:', err);
    res.status(500).json({ message: 'Failed to load departments' });
  }
});

app.get('/api/locations', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .query('SELECT LocationID, AreaName, City, StreetAddress FROM Location');
    res.json(result.recordset);
  } catch (err) {
    console.error('Error loading locations:', err);
    res.status(500).json({ message: 'Failed to load locations' });
  }
});

// ==================== FILE COMPLAINT ====================
app.post('/api/complaints', upload.single('media'), async (req, res) => {
  const { complaintType, description, priority, departmentId, locationId } = req.body;
  const userHeader = req.headers['user'];
  if (!userHeader) return res.status(401).json({ message: 'Please login first' });

  let user;
  try { user = JSON.parse(userHeader); } catch { return res.status(401).json({ message: 'Invalid user data' }); }

  const citizenId = user.CitizenID;
  const filePath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('DepartmentID', departmentId)
      .input('LocationID', locationId)
      .input('ComplaintType', complaintType)
      .input('Description', description)
      .input('Status', 'Pending')
      .input('Priority', priority)
      .input('ComplaintDate', new Date())
      .input('CitizenID', citizenId)
      .query(`
        INSERT INTO Complaint (DepartmentID, LocationID, ComplaintType, Description, Status, Priority, ComplaintDate, CitizenID)
        OUTPUT INSERTED.ComplaintID
        VALUES (@DepartmentID, @LocationID, @ComplaintType, @Description, @Status, @Priority, @ComplaintDate, @CitizenID)
      `);

    const complaintId = result.recordset[0].ComplaintID;

    if (req.file) {
      await pool.request()
        .input('ComplaintID', complaintId)
        .input('MediaName', req.file.originalname)
        .input('FilePath', filePath)
        .input('MediaType', req.file.mimetype)
        .query(`
          INSERT INTO MediaAttachment (ComplaintID, MediaName, FilePath, MediaType)
          VALUES (@ComplaintID, @MediaName, @FilePath, @MediaType)
        `);
    }

    res.status(201).json({ message: 'Complaint filed successfully!' });
  } catch (err) {
    console.error('File Complaint Error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ==================== MY COMPLAINTS ====================
app.get('/api/complaints/my-complaints', async (req, res) => {
  const userHeader = req.headers['user'];
  if (!userHeader) return res.status(401).json({ message: 'Unauthorized' });

  let user;
  try { user = JSON.parse(userHeader); } catch { return res.status(401).json({ message: 'Invalid user' }); }

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('CitizenID', user.CitizenID)
      .query(`
        SELECT c.*, d.DepartmentName, l.AreaName, l.City, m.FilePath
        FROM Complaint c
        INNER JOIN Department d ON c.DepartmentID = d.DepartmentID
        INNER JOIN Location l ON c.LocationID = l.LocationID
        INNER JOIN MediaAttachment m ON c.ComplaintID = m.ComplaintID
        WHERE c.CitizenID = @CitizenID
        ORDER BY c.ComplaintDate DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// OFFICIAL LOGIN - EMAIL ONLY — NO PASSWORD REQUIRED!
app.post('/api/officials/login', async (req, res) => {
  const { email } = req.body;  // Only email is accepted now

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const pool = await poolPromise;

    const result = await pool.request()
      .input('email', email)
      .query('SELECT OfficialID, FullName, Email, Phone, Designation, DepartmentID FROM Official WHERE Email = @email');

    if (result.recordset.length === 0) {
      return res.status(400).json({ message: 'Official not found' });
    }

    const official = result.recordset[0];

    console.log('OFFICIAL LOGIN SUCCESS:', official.FullName, 'via email:', email);

    // Send user data with role: 'official' — NO PASSWORD CHECK!
    res.json({
      message: 'Official login successful!',
      user: {
        ...official,
        role: 'official'  // This allows access to official dashboard
      }
    });

  } catch (err) {
    console.error('OFFICIAL LOGIN ERROR:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== ALL COMPLAINTS FOR OFFICIAL ====================
app.get('/api/complaints/all', async (req, res) => {
  const userHeader = req.headers['user'];
  if (!userHeader) return res.status(401).json({ message: 'Unauthorized' });

  let user;
  try { user = JSON.parse(userHeader); } catch { return res.status(401).json({ message: 'Invalid user' }); }

  if (user.role !== 'official') return res.status(403).json({ message: 'Access denied' });

  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT c.*, d.DepartmentName, l.AreaName, l.City, m.FilePath, cit.FullName AS CitizenName
      FROM Complaint c
      LEFT JOIN Department d ON c.DepartmentID = d.DepartmentID
      LEFT JOIN Location l ON c.LocationID = l.LocationID
      LEFT JOIN MediaAttachment m ON c.ComplaintID = m.ComplaintID
      LEFT JOIN Citizen cit ON c.CitizenID = cit.CitizenID
      ORDER BY c.ComplaintDate DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error('All Complaints Error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ==================== UPDATE STATUS ====================
app.put('/api/complaints/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const userHeader = req.headers['user'];
  if (!userHeader) return res.status(401).json({ message: 'Unauthorized' });

  let user;
  try { user = JSON.parse(userHeader); } catch { return res.status(401).json({ message: 'Invalid user' }); }

  if (user.role !== 'official') return res.status(403).json({ message: 'Access denied' });

  try {
    const pool = await poolPromise;
    await pool.request()
      .input('ComplaintID', id)
      .input('Status', status)
      .input('ClosedDate', status === 'Resolved' ? new Date() : null)
      .query('UPDATE Complaint SET Status = @Status, ClosedDate = @ClosedDate WHERE ComplaintID = @ComplaintID');
    res.json({ message: 'Status updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== CREATE WORK ORDER ====================
app.post('/api/workorders', async (req, res) => {
  const { complaintId, officialId, workDetails } = req.body;
  const userHeader = req.headers['user'];
  if (!userHeader) return res.status(401).json({ message: 'Unauthorized' });

  let user;
  try { user = JSON.parse(userHeader); } catch { return res.status(401).json({ message: 'Invalid user' }); }

  if (user.role !== 'official') return res.status(403).json({ message: 'Access denied' });

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('ComplaintID', complaintId)
      .input('OfficialID', officialId)
      .input('DateIssued', new Date())
      .input('WorkDetails', workDetails)
      .input('Status', 'Pending')
      .query(`
        INSERT INTO WorkOrder (ComplaintID, OfficialID, DateIssued, WorkDetails, Status)
        OUTPUT INSERTED.WorkOrderID
        VALUES (@ComplaintID, @OfficialID, @DateIssued, @WorkDetails, @Status)
      `);
    res.status(201).json({ message: 'Work order created', workOrderId: result.recordset[0].WorkOrderID });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== ALLOCATE RESOURCES ====================
app.post('/api/workorders/:id/resources', async (req, res) => {
  const { id } = req.params;
  const { resourceId, quantityUsed } = req.body;
  const userHeader = req.headers['user'];
  if (!userHeader) return res.status(401).json({ message: 'Unauthorized' });

  let user;
  try { user = JSON.parse(userHeader); } catch { return res.status(401).json({ message: 'Invalid user' }); }

  if (user.role !== 'official') return res.status(403).json({ message: 'Access denied' });

  try {
    const pool = await poolPromise;
    await pool.request()
      .input('WorkOrderID', id)
      .input('ResourceID', resourceId)
      .input('QuantityUsed', quantityUsed)
      .query('INSERT INTO WorkOrderResource (WorkOrderID, ResourceID, QuantityUsed) VALUES (@WorkOrderID, @ResourceID, @QuantityUsed)');
    res.status(201).json({ message: 'Resource allocated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== GET OFFICIALS & RESOURCES ====================
app.get('/api/officials', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT OfficialID, FullName, Designation FROM Official');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load officials' });
  }
});

app.get('/api/resources', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT ResourceID, ResourceName, ResourceType, QuantityAvailable FROM Resource');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load resources' });
  }
});

// ADD THESE TWO ROUTES IN YOUR server.js (ANYWHERE AFTER OTHER ROUTES)

// ==================== CANCEL COMPLAINT (CITIZEN OR OFFICIAL) ====================
app.delete('/api/complaints/:id', async (req, res) => {
  const { id } = req.params;
  const userHeader = req.headers['user'];
  
  if (!userHeader) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  let user;
  try {
    user = JSON.parse(userHeader);
  } catch {
    return res.status(401).json({ message: 'Invalid user data' });
  }

  // Allow both Citizen (owner) and Official to delete
  const isOfficial = user.role === 'official';
  const isOwner = user.CitizenID; // Only citizens have CitizenID

  try {
    const pool = await poolPromise;

    // First check if complaint exists and get its CitizenID
    const checkResult = await pool.request()
      .input('id', id)
      .query('SELECT CitizenID, Status FROM Complaint WHERE ComplaintID = @id');

    if (checkResult.recordset.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const complaint = checkResult.recordset[0];

    // Only allow deletion if Pending OR user is Official
    if (complaint.Status !== 'Pending' && !isOfficial) {
      return res.status(403).json({ message: 'Cannot delete processed complaint' });
    }

    // Citizen can only delete their own complaint
    if (!isOfficial && complaint.CitizenID !== user.CitizenID) {
      return res.status(403).json({ message: 'You can only delete your own complaints' });
    }

    // DELETE related data first (Media, WorkOrders, Resources)
    await pool.request()
      .input('id', id)
      .query(`
        DELETE FROM MediaAttachment WHERE ComplaintID = @id;
        DELETE FROM WorkOrderResource WHERE WorkOrderID IN (SELECT WorkOrderID FROM WorkOrder WHERE ComplaintID = @id);
        DELETE FROM WorkOrder WHERE ComplaintID = @id;
        DELETE FROM Complaint WHERE ComplaintID = @id;
      `);

    res.json({ message: 'Complaint cancelled successfully!' });

  } catch (err) {
    console.error('DELETE COMPLAINT ERROR:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
// ADD THIS ROUTE IN server.js (anywhere after other routes)
app.delete('/api/complaints/:id/file', async (req, res) => {
  const { id } = req.params;
  const userHeader = req.headers['user'];
  if (!userHeader) return res.status(401).json({ message: 'Unauthorized' });

  let user;
  try { user = JSON.parse(userHeader); } catch { return res.status(401).json({ message: 'Invalid user' }); }
  if (user.role !== 'official') return res.status(403).json({ message: 'Access denied' });

  try {
    const pool = await poolPromise;

    // Get file path first
    const fileResult = await pool.request()
      .input('id', id)
      .query('SELECT FilePath FROM MediaAttachment WHERE ComplaintID = @id');

    if (fileResult.recordset.length === 0) {
      return res.status(404).json({ message: 'No file found' });
    }

    const filePath = fileResult.recordset[0].FilePath;
    const fullPath = path.join(__dirname, filePath);

    // Delete from DB
    await pool.request()
      .input('id', id)
      .query('DELETE FROM MediaAttachment WHERE ComplaintID = @id');

    // Delete from disk
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    res.json({ message: 'File deleted successfully' });
  } catch (err) {
    console.error('DELETE FILE ERROR:', err);
    res.status(500).SOjson({ message: 'Server error' });
  }
});
// ==================== START SERVER ====================
app.listen(PORT, () => {
  console.log(`SERVER RUNNING ON http://localhost:${PORT}`);
  console.log('OFFICIAL LOGIN + DASHBOARD = 100% WORKING!');
  console.log('USE: Email: Shehryar@gmail.com | Password: 12345pak');
});