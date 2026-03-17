import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const fetchAppointments = async (active = true) => {
    try {
      const appointmentsRes = await api.get('/appointments/my');
      if (!active) return;
      setAppointments(appointmentsRes.data || []);
    } catch (err) {
      if (!active) return;
      console.warn("Can not fetch appointments", err);
      if (err.response?.status === 401) navigate('/login');
    } finally {
      if (active) setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchAppointments(active);
    return () => { active = false; };
  }, [navigate]);

  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('09:00');
  const [bookMsg, setBookMsg] = useState('');
  const [bookErr, setBookErr] = useState('');

  const calculateEndTime = (startTime) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    let endMinutes = minutes + 15;
    let endHours = hours;
    if (endMinutes >= 60) {
      endMinutes -= 60;
      endHours += 1;
    }
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookMsg('');
    setBookErr('');
    
    try {
      const timeSlot = `${newTime}-${calculateEndTime(newTime)}`;
      await api.post('/appointments', { 
        appointmentDate: newDate, 
        timeSlot: timeSlot 
      });
      setBookMsg('Appointment booked successfully!');
      setNewDate('');
      setNewTime('09:00');
      fetchAppointments();
    } catch (err) {
      setBookErr(err.response?.data?.error || 'Failed to book appointment');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading your profile...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 px-6 py-4 flex justify-between items-center h-16 shadow-sm">
        <h1 className="text-xl font-bold text-gray-800">Patient Dashboard</h1>
        <button 
          onClick={handleLogout} 
          className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded hover:bg-red-50"
        >
          Logout
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-8 space-y-6">
        
        <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-2">
            <h2 className="text-2xl font-bold text-gray-900 mt-1">Hello, {user?.name || 'Patient'}</h2>
        </section>

        <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
           <h3 className="text-lg font-bold text-gray-900 mb-4">Book a New Appointment</h3>
           {bookMsg && <div className="mb-4 text-sm text-green-700 bg-green-50 p-3 rounded border border-green-100">{bookMsg}</div>}
           {bookErr && <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded border border-red-100">{bookErr}</div>}
            <form onSubmit={handleBook} className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="w-full sm:w-auto flex-1">
                <label className="block text-sm text-gray-600 mb-1">Date</label>
                <input type="date" required value={newDate} onChange={e => setNewDate(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"/>
              </div>
              <div className="w-full sm:w-auto flex-1">
                <label className="block text-sm text-gray-600 mb-1">Time</label>
                <select required value={newTime} onChange={e => setNewTime(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                  <option value="09:00">09:00 AM</option>
                  <option value="09:15">09:15 AM</option>
                  <option value="09:30">09:30 AM</option>
                  <option value="09:45">09:45 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="10:15">10:15 AM</option>
                  <option value="10:30">10:30 AM</option>
                  <option value="10:45">10:45 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="11:15">11:15 AM</option>
                  <option value="11:30">11:30 AM</option>
                  <option value="11:45">11:45 AM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="14:15">02:15 PM</option>
                  <option value="14:30">02:30 PM</option>
                  <option value="14:45">02:45 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="15:15">03:15 PM</option>
                  <option value="15:30">03:30 PM</option>
                  <option value="15:45">03:45 PM</option>
                  <option value="16:00">04:00 PM</option>
                </select>
              </div>
              <button type="submit" className="w-full sm:w-auto bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">Book</button>
           </form>
        </section>

        <section className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
             <div>
               <h3 className="text-lg font-bold text-gray-900">My Appointments</h3>
             </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-medium">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Time Slot</th>
                  <th className="px-6 py-4">Token</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {appointments.length > 0 ? appointments.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{new Date(item.appointmentDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{item.timeSlot}</td>
                    <td className="px-6 py-4">{item.queueEntry?.tokenNumber || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500 bg-gray-50/30">
                      You have no appointments on record.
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
