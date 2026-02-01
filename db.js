// db.js
const sql = require('mssql');

const config = {
  user: 'FixItUser',           // ← your SQL user
  password: 'StrongPassword123',           // ← your password
  server: 'localhost',
  database: 'FIXITDB',
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('Connected to SQL Server successfully!');
    console.log('Database: FIXITDB');
    return pool;
  })
  .catch(err => {
    console.error('Database connection failed:', err);
    process.exit(1);
  });

module.exports = { poolPromise, sql };