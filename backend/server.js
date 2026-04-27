const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'epms'
});

db.connect((err) => {
    if (err) {
        console.error('MySQL connection failed:', err);
       
    }
    console.log('Connected to MySQL database');
});

app.get('/employees', (req, res) => {
    const sql = 'SELECT e.*, d.DepartmentName FROM employee e LEFT JOIN department d ON e.DepartmentCode = d.DepartmentCode';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching employees:', err);
            return res.status(500).json({ error: 'Failed to fetch employees' });
        }
        res.json(results);
    });
});

app.get('/departments', (req, res) => {
    const sql = 'SELECT * FROM department';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching departments:', err);
            return res.status(500).json({ error: 'Failed to fetch departments' });
        }
        res.json(results);
    });
});

app.post('/employees', (req, res) => {
    const employeeNumber = req.body.employeeNumber;
    const FirstName = req.body.FirstName;
    const LastName = req.body.LastName;
    const Position = req.body.Position || null;
    const Address = req.body.Address || null;
    const Telephone = req.body.Telephone || null;
    const Gender = req.body.Gender || null;
    const hiredDate = req.body.hiredDate || null;
    const DepartmentCode = req.body.DepartmentCode || null;

    if (!employeeNumber || !FirstName || !LastName) {
        return res.status(400).json({ error: 'employeeNumber, FirstName, and LastName are required' });
    }

    const sql = 'INSERT INTO employee (employeeNumber, FirstName, LastName, Position, Address, Telephone, Gender, hiredDate, DepartmentCode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';

    db.query(sql, [employeeNumber, FirstName, LastName, Position, Address, Telephone, Gender, hiredDate, DepartmentCode], (err, results) => {
        if (err) {
            console.error('Error adding employee:', err);
            return res.status(500).json({ error: 'Failed to add employee', details: err.sqlMessage || err.message });
        }
        res.json({ message: 'Employee added successfully', employeeId: results.insertId });
    });
});

app.put('/employees/:employeeNumber', (req, res) => {
    const { employeeNumber } = req.params;
    const { FirstName, LastName, Position, Address, Telephone, Gender, hiredDate, DepartmentCode } = req.body;
    const sql = 'UPDATE employee SET FirstName = ?, LastName = ?, Position = ?, Address = ?, Telephone = ?, Gender = ?, hiredDate = ?, DepartmentCode = ? WHERE employeeNumber = ?';

    db.query(sql, [FirstName, LastName, Position, Address, Telephone, Gender, hiredDate, DepartmentCode, employeeNumber], (err, results) => {
        if (err) {
            console.error('Error updating employee:', err);
            return res.status(500).json({ error: 'Failed to update employee' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        res.json({ message: 'Employee updated successfully' });
    });
});

app.delete('/employees/:employeeNumber', (req, res) => {
    const { employeeNumber } = req.params;
    const sql = 'DELETE FROM employee WHERE employeeNumber = ?';

    db.query(sql, [employeeNumber], (err, results) => {
        if (err) {
            console.error('Error deleting employee:', err);
            return res.status(500).json({ error: 'Failed to delete employee' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        res.json({ message: 'Employee deleted successfully' });
    });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

