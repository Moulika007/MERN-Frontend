import { useEffect, useState } from 'react';
import { Check, X, Bell, Loader, User } from 'lucide-react';
import api from '../utils/api';

const Notifications = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const { data } = await api.get('/requests/received');
      setRequests(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id, petName) => {
    if(!window.confirm(`Are you sure you want to approve the request for ${petName}? This will mark the pet as sold.`)) return;
    try {
      await api.put(`/requests/${id}/approve`);
      
      // ✅ Update UI locally to show "Accepted" instead of removing it
      setRequests(prevRequests => 
        prevRequests.map(req => 
          req._id === id ? { ...req, status: 'approved' } : req
        )
      );
    } catch (error) {
      alert("Error approving request");
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/requests/${id}/reject`);
      setRequests(prevRequests => 
        prevRequests.map(req => 
          req._id === id ? { ...req, status: 'rejected' } : req
        )
      );
    } catch (error) {
      alert("Error rejecting request");
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Loader className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 flex items-center">
          <Bell className="w-8 h-8 mr-3 text-orange-600" /> 
          Adoption Notifications
        </h1>

        {requests.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl shadow-sm text-center text-gray-500">
            No notifications yet.
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              // ✅ FIX: Correctly get image source (Handle array or string)
              const petImage = req.pet?.images?.[0] || req.pet?.image || "https://via.placeholder.com/100";
              const isApproved = req.status === 'approved';
              const isRejected = req.status === 'rejected';

              return (
                <div key={req._id} className={`p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-center justify-between gap-4 border transition-all ${isApproved ? 'bg-green-50 border-green-200' : isRejected ? 'bg-red-50 border-red-200 opacity-75' : 'bg-white border-transparent'}`}>
                  
                  {/* Pet & Buyer Info */}
                  <div className="flex items-center gap-5 w-full">
                    <img 
                      src={petImage} 
                      alt="Pet" 
                      className="w-20 h-20 rounded-xl object-cover shadow-sm bg-gray-200" 
                    />
                    <div className="flex-grow">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-xl text-gray-900">{req.pet?.name || "Unknown Pet"}</h3>
                        <span className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="flex items-center mt-1 text-gray-600">
                        <User className="w-4 h-4 mr-1" />
                        <span className="text-sm">Request from: <span className="font-bold text-indigo-700">{req.buyer?.name}</span></span>
                      </div>
                      <p className="text-xs text-gray-500 ml-5">{req.buyer?.email}</p>
                      
                      {/* ✅ Status Message */}
                      {isApproved && <p className="text-green-700 font-bold mt-2 text-sm">✓ Request Accepted</p>}
                      {isRejected && <p className="text-red-700 font-bold mt-2 text-sm">✕ Request Rejected</p>}
                    </div>
                  </div>

                  {/* Actions (Hide buttons if already processed) */}
                  {!isApproved && !isRejected && (
                    <div className="flex gap-3 min-w-[200px] justify-end">
                      <button 
                        onClick={() => handleReject(req._id)}
                        className="flex items-center px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition font-medium"
                      >
                        <X className="w-4 h-4 mr-1" /> Reject
                      </button>
                      <button 
                        onClick={() => handleApprove(req._id, req.pet?.name)}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-md font-bold"
                      >
                        <Check className="w-4 h-4 mr-1" /> Accept
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;