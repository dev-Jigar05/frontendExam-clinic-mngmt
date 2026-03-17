import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function AdminDashboard() {
  const [clinic, setClinic] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('patient');
  const [newPhone, setNewPhone] = useState('');
  const [createMsg, setCreateMsg] = useState('');
  const [createErr, setCreateErr] = useState('');

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch(err) {
      console.log(err);
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateMsg('');
    setCreateErr('');
    
    try {
      await api.post('/admin/users', {
        name: newName,
        email: newEmail,
        password: newPassword,
        phone: newPhone,
        role: newRole
      });
      setCreateMsg('User created successfully!');
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewPhone('');
      setNewRole('patient');
      fetchUsers();
    } catch (err) {
      setCreateErr(err.response?.data?.error || 'Failed to create user');
    }
  };

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const [clinicRes, usersRes] = await Promise.all([
          api.get('/admin/clinic'),
          api.get('/admin/users')
        ]);
        if (!active) return;
        setClinic(clinicRes.data);
        setUsers(usersRes.data);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.error || 'Failed to fetch dashboard data');
        if (err.response?.status === 401) navigate('/login');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => { active = false; };
  }, [navigate]);

  if (loading) return <div className="min-h-screen flex text-gray-500 items-center justify-center">Loading dashboard...</div>;
  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-red-50 text-red-600 p-6 rounded-lg text-center border border-red-100">
        <p className="mb-4">{error}</p>
        <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Logout</button>
      </div>
    </div>
  );

  const filteredUsers = users.filter((u) => {
      return roleFilter === 'all' || u.role === roleFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 px-6 py-4 flex justify-between items-center h-16 shadow-sm">
        <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
        <button 
          onClick={handleLogout} 
          className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded hover:bg-red-50"
        >
          Logout
        </button>
      </header>

      <div className="max-w-7xl mx-auto px-6 mt-8 space-y-6">
        {clinic && (
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mt-1">{clinic.name}</h2>
            </div>
            <div className="bg-blue-50 px-5 py-3 rounded-lg border border-blue-100 text-center min-w-[140px]">
              <p className="text-xs text-blue-600 font-semibold tracking-wide uppercase">Total Users</p>
              <p className="text-3xl font-bold text-blue-700">{clinic.userCount || users.length}</p>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm lg:col-span-1 self-start">
            <h3 className="text-lg font-bold text-gray-900 mb-5 pb-2 border-b border-gray-100">Add New User</h3>
            {createMsg && <div className="mb-4 bg-green-50 text-green-700 p-3 rounded-lg text-sm border border-green-100">{createMsg}</div>}
            {createErr && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">{createErr}</div>}
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Name</label>
                <input className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newName} onChange={e=>setNewName(e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
                <input type="email" className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newEmail} onChange={e=>setNewEmail(e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Password</label>
                <input type="password" className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Phone</label>
                <input className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newPhone} onChange={e=>setNewPhone(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Role</label>
                <select className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newRole} onChange={e=>setNewRole(e.target.value)}>
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors mt-2 text-sm">Create User</button>
            </form>
          </section>
          

          
          <section className="bg-white rounded-xl border border-gray-200 shadow-sm lg:col-span-2 overflow-hidden flex flex-col h-full">
            <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row gap-4 justify-between items-center flex-shrink-0">
              <h3 className="text-lg font-bold text-gray-900">User Directory</h3>
              <div className="flex gap-3 w-full sm:w-auto">
                <select 
                  className="bg-white border border-gray-300 text-gray-700 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                  value={roleFilter} 
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                   <option value="all">All Roles</option>
                   <option value="patient">Patient</option>
                   <option value="doctor">Doctor</option>
                   <option value="receptionist">Receptionist</option>
                </select>
              </div>
            </div>
            <div className="flex-grow">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-medium">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                      <td className="px-6 py-4">{user.email}</td>
                      <td className="px-6 py-4">
                        <span>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{user.phone || '-'}</td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-gray-500 bg-gray-50/30">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
