import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function DoctorDashboard() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  useEffect(() => {
    let active = true;
    const fetchQueue = async () => {
      try {
        const res = await api.get('/doctor/queue');
        if (!active) return;
        setQueue(res.data);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.error || 'Failed to fetch queue');
        if (err.response?.status === 401) navigate('/login');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchQueue();
    return () => { active = false; };
  }, [navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading data...</div>;
  if (error) return (
     <div className="min-h-screen flex items-center justify-center">
       <div className="bg-red-50 text-red-600 p-6 rounded-lg text-center border border-red-100">
         <p className="mb-4">{error}</p>
         <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Logout</button>
       </div>
     </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 px-6 py-4 flex justify-between items-center h-16 shadow-sm">
        <h1 className="text-xl font-bold text-gray-800">Doctor Dashboard</h1>
        <button 
          onClick={handleLogout} 
          className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded hover:bg-red-50"
        >
          Logout
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-8 space-y-6">
        <section className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
             <div>
               <h3 className="text-lg font-bold text-gray-900">Today's Queue</h3>
             </div>
             <div className="flex items-center gap-3">
               <input 
                 type="text" 
                 placeholder="Search patient name..." 
                 className="px-3 py-1.5 border border-gray-200 rounded text-sm outline-none focus:border-blue-400 bg-white"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
               <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold border border-blue-100">
                 {queue.length} Total Patients
               </div>
             </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 border-b border-gray-100  font-medium">
                <tr>
                  <th className="px-6 py-4">Token</th>
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {queue.filter(item => (item.patientName || '').toLowerCase().includes(searchTerm.toLowerCase())).map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                        {item.tokenNumber}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{item.patientName}</td>
                    <td className="px-6 py-4">
                        {item.status.replace('_', ' ')}
                    </td>
                  </tr>
                ))}
                
                {queue.length === 0 && (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center text-gray-500 bg-gray-50/30">
                      No patients in queue today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
