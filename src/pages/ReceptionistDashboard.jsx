import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function ReceptionistDashboard() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [dateStr, setDateStr] = useState(new Date().toISOString().split('T')[0]);
  
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/queue?date=${dateStr}`);
      setQueue(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch queue');
      if (err.response?.status === 401) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [dateStr]);

  const updateStatus = async (id, status) => {
    try {
      if (status === 'cancelled') {
        const confirmDelete = window.confirm("Are you sure you want to cancel this appointment?");
        if (!confirmDelete) return;
        await api.patch(`/queue/${id}`, { status: 'skipped' });
      } else {
        await api.patch(`/queue/${id}`, { status });
      }
      fetchQueue();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 px-6 py-4 flex justify-between items-center h-16 shadow-sm">
        <h1 className="text-xl font-bold text-gray-800">Reception Desk</h1>
        <button 
          onClick={handleLogout} 
          className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded hover:bg-red-50"
        >
          Logout
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 mt-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Manage Daily Queue</h2>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white border border-gray-200 shadow-sm flex items-center gap-3 rounded-xl">
               <span className="text-sm font-medium text-gray-600">Date:</span>
               <input 
                  type="date" 
                  className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 outline-none p-2 font-mono"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
               />
               <button className="bg-gray-900 hover:bg-gray-800 text-white font-medium text-sm px-4 py-2 rounded-lg transition-colors" onClick={fetchQueue}>
                  Load
               </button>
            </div>
          </div>
        </div>

        {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm font-medium">
              {error}
            </div>
        )}
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
           <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col">
             <span>Total</span>
             <span className="text-2xl font-bold text-gray-800">{queue.length}</span>
           </div>
           <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col">
             <span>Waiting</span>
             <span className="text-2xl font-bold text-gray-800">{queue.filter(q => q.status === 'waiting').length}</span>
           </div>
           <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col">
             <span>In Progress</span>
             <span className="text-2xl font-bold text-gray-800">{queue.filter(q => q.status === 'in_progress').length}</span>
           </div>
           <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col">
             <span>Done</span>
             <span className="text-2xl font-bold text-gray-800">{queue.filter(q => q.status === 'done').length}</span>
           </div>
        </div>

        <div className="bg-white shadow-sm rounded-xl border border-gray-200 relative min-h-[400px] overflow-hidden">
          
          {loading && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-10 flex items-center justify-center">
               <div className="text-gray-500 font-medium">Loading...</div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Token No.</th>
                  <th className="px-6 py-4 font-semibold">Patient</th>
                  <th className="px-6 py-4 font-semibold">Phone</th>
                  <th className="px-6 py-4 font-semibold">Current Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {queue.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono bg-gray-100 text-gray-800 font-bold px-2 py-1 rounded text-xs border border-gray-200">
                        TKN-{item.tokenNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{item.appointment?.patient?.name || 'Unknown'}</td>
                    <td className="px-6 py-4 text-gray-500">{item.appointment?.patient?.phone || '-'}</td>
                    <td className="px-6 py-4">
                      <span>
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex gap-2 justify-end">
                         {item.status === 'waiting' && (
                           <>
                             <button className="text-xs px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium rounded-lg transition-colors border border-blue-200" onClick={() => updateStatus(item.id, 'in_progress')}>Call In</button>
                             <button className="text-xs px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 font-medium rounded-lg transition-colors border border-red-200" onClick={() => updateStatus(item.id, 'cancelled')}>Cancel</button>
                             <button className="text-xs px-3 py-1.5 bg-white text-gray-500 hover:bg-gray-50 font-medium rounded-lg transition-colors border border-gray-200" onClick={() => updateStatus(item.id, 'skipped')}>Skip</button>
                           </>
                         )}
                         {item.status === 'in_progress' && (
                           <button className="text-xs px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium rounded-lg transition-colors border border-emerald-200" onClick={() => updateStatus(item.id, 'done')}>Mark Done</button>
                         )}
                         {(item.status === 'done' || item.status === 'skipped') && (
                           <span className="text-xs text-gray-400 italic px-2">No further actions</span>
                         )}
                       </div>
                    </td>
                  </tr>
                ))}
                
                {queue.length === 0 && !loading && (
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center text-gray-500 bg-gray-50/30">
                         <p>No queued appointments found for {dateStr}.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
