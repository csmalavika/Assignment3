import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// MongoDB connection
const mongoURI = process.env.MONGO_URI || 'your-mongodb-atlas-uri-here'
mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('❌ MongoDB connection error:', err))

// Employee Schema
const employeeSchema = new mongoose.Schema({
  name: String,
  designation: String,
  location: String,
  salary: Number
})

const Employee = mongoose.model('Employee', employeeSchema)

// Routes
// GET all employees
app.get('/api/employees', async (req, res) => {
  try {
    const employees = await Employee.find()
    res.json(employees)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET one employee
app.get('/api/employees/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
    if (!employee) return res.status(404).json({ message: 'Employee not found' })
    res.json(employee)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST new employee
app.post('/api/employees', async (req, res) => {
  try {
    const newEmployee = new Employee(req.body)
    const savedEmployee = await newEmployee.save()
    res.status(201).json(savedEmployee)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT update employee
app.put('/api/employees/:id', async (req, res) => {
  try {
    const updatedEmployee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!updatedEmployee) return res.status(404).json({ message: 'Employee not found' })
    res.json(updatedEmployee)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE employee
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id)
    if (!deletedEmployee) return res.status(404).json({ message: 'Employee not found' })
    res.json({ message: 'Employee deleted successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Serve static frontend (dist/build folder)
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const distPath = path.join(__dirname, 'dist')

app.use(express.static(distPath))
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

// Start server
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`))
