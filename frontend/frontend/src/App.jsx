import { useState, useEffect } from 'react';
import api from '../api/axios.js';
import { Plus, Users, Pencil, Trash2, X } from 'lucide-react';

export default function EmployeeForm() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    employeeNumber: '',
    FirstName: '',
    LastName: '',
    Position: '',
    Address: '',
    Telephone: '',
    Gender: 'Male',
    hiredDate: '',
    DepartmentCode: ''
  });

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees');
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
      if (res.data.length > 0 && !editing) {
        setForm(prev => ({ ...prev, DepartmentCode: res.data[0].DepartmentCode }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = (deptCode = '') => ({
    employeeNumber: '', FirstName: '', LastName: '', Position: '',
    Address: '', Telephone: '', Gender: 'Male', hiredDate: '', DepartmentCode: deptCode
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.DepartmentCode) {
      setMessage('Please select a department.');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    try {
      if (editing) {
        await api.put(`/employees/${form.employeeNumber}`, form);
        setMessage('Employee updated successfully!');
      } else {
        await api.post('/employees', form);
        setMessage('Employee added successfully!');
      }
      setEditing(false);
      setForm(resetForm(departments[0]?.DepartmentCode || ''));
      fetchEmployees();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      const details = err.response?.data?.details;
      setMessage(details || err.response?.data?.message || 'Error saving employee');
    }
  };

  const handleEdit = (emp) => {
    const formatDate = (d) => {
      if (!d) return '';
      const date = new Date(d);
      if (isNaN(date)) return d;
      return date.toISOString().split('T')[0];
    };
    setForm({
      employeeNumber: emp.employeeNumber,
      FirstName: emp.FirstName || '',
      LastName: emp.LastName || '',
      Position: emp.Position || '',
      Address: emp.Address || '',
      Telephone: emp.Telephone || '',
      Gender: emp.Gender || 'Male',
      hiredDate: formatDate(emp.hiredDate),
      DepartmentCode: emp.DepartmentCode || ''
    });
    setEditing(true);
    setMessage('');
  };

  const handleDelete = async (employeeNumber) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      await api.delete(`/employees/${employeeNumber}`);
      setMessage('Employee deleted successfully!');
      fetchEmployees();
      if (editing && form.employeeNumber === employeeNumber) {
        setEditing(false);
        setForm(resetForm(departments[0]?.DepartmentCode || ''));
      }
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      const details = err.response?.data?.details;
      setMessage(details || err.response?.data?.message || 'Error deleting employee');
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setForm(resetForm(departments[0]?.DepartmentCode || ''));
    setMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Users className="text-indigo-600" size={28} />
        <h1 className="text-2xl font-bold text-gray-800">Employee Management</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <Plus size={20} className="text-indigo-600" />
            {editing ? 'Edit Employee' : 'Add New Employee'}
          </h2>
          {message && (
            <div className={`p-3 rounded-lg mb-4 text-sm ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {message}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee Number</label>
                <input name="employeeNumber" value={form.employeeNumber} onChange={handleChange} disabled={editing} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-100" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select name="DepartmentCode" value={form.DepartmentCode} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
                  <option value="">-- Select Department --</option>
                  {departments.map(d => <option key={d.DepartmentCode} value={d.DepartmentCode}>{d.DepartmentName}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input name="FirstName" value={form.FirstName} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input name="LastName" value={form.LastName} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
              <input name="Position" value={form.Position} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input name="Address" value={form.Address} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telephone</label>
                <input name="Telephone" value={form.Telephone} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select name="Gender" value={form.Gender} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hired Date</label>
              <input type="date" name="hiredDate" value={form.hiredDate} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition">
                {editing ? 'Update Employee' : 'Add Employee'}
              </button>
              {editing && (
                <button type="button" onClick={cancelEdit} className="px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition flex items-center gap-2">
                  <X size={18} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Employee List</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 font-medium">
                <tr>
                  <th className="px-3 py-2 text-left">Emp#</th>
                  <th className="px-3 py-2 text-left">Name</th>
                  <th className="px-3 py-2 text-left">Position</th>
                  <th className="px-3 py-2 text-left">Department</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map(emp => (
                  <tr key={emp.employeeNumber} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium">{emp.employeeNumber}</td>
                    <td className="px-3 py-2">{emp.FirstName} {emp.LastName}</td>
                    <td className="px-3 py-2">{emp.Position}</td>
                    <td className="px-3 py-2">{emp.DepartmentName || emp.DepartmentCode}</td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleEdit(emp)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition" title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(emp.employeeNumber)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {employees.length === 0 && <p className="text-gray-400 text-center py-6">No employees found</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

