import React, { useEffect, useState, useCallback } from "react";
import api from "../utils/api"; // ✅ use centralized axios instance
import { useAuth } from "../context/AuthContext";

const AdminDashboard = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingNGOs, setPendingNGOs] = useState([]);

  // ✅ Fetch dashboard data
  const fetchDashboard = useCallback(async () => {
    try {
      console.log("Admin token being sent:", token);

      // Stats
      const statsRes = await api.get("/admin/stats");
      setStats(statsRes.data);

      // Pending NGOs
      const ngosRes = await api.get("/admin/pending-ngos");
      setPendingNGOs(ngosRes.data);
    } catch (err) {
      console.error(
        "Error fetching admin dashboard:",
        err.response ? err.response.data : err.message
      );
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchDashboard();
  }, [token, fetchDashboard]);

  // ✅ Approve NGO
  const handleApprove = async (ngoId) => {
    try {
      await api.put(`/admin/verify-ngo/${ngoId}`, { action: "approve" });
      alert("NGO approved successfully ✅");
      fetchDashboard(); // refresh list
    } catch (err) {
      console.error("Error approving NGO:", err.response?.data || err.message);
    }
  };

  // ✅ Reject NGO
  const handleReject = async (ngoId) => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;

    try {
      await api.put(`/admin/verify-ngo/${ngoId}`, {
        action: "reject",
        reason,
      });
      alert("NGO rejected ❌");
      fetchDashboard(); // refresh list
    } catch (err) {
      console.error("Error rejecting NGO:", err.response?.data || err.message);
    }
  };

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* Stats Section */}
      {!stats ? (
        <p>Loading stats...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-4 bg-gray-100 rounded shadow">
            <h3>Total Users</h3>
            <p>{stats.totalUsers}</p>
          </div>
          <div className="p-4 bg-gray-100 rounded shadow">
            <h3>Total Donors</h3>
            <p>{stats.totalDonors}</p>
          </div>
          <div className="p-4 bg-gray-100 rounded shadow">
            <h3>Total NGOs</h3>
            <p>{stats.totalNGOs}</p>
          </div>
          <div className="p-4 bg-gray-100 rounded shadow">
            <h3>Verified NGOs</h3>
            <p>{stats.verifiedNGOs}</p>
          </div>
          <div className="p-4 bg-gray-100 rounded shadow">
            <h3>Pending NGOs</h3>
            <p>{stats.pendingNGOs}</p>
          </div>
          <div className="p-4 bg-gray-100 rounded shadow">
            <h3>Rejected NGOs</h3>
            <p>{stats.rejectedNGOs}</p>
          </div>
        </div>
      )}

      {/* Pending NGO Verifications */}
      <h2 className="text-2xl font-semibold mb-4">Pending NGO Verifications</h2>
      {pendingNGOs.length === 0 ? (
        <p>No NGOs pending verification 🎉</p>
      ) : (
        <ul className="space-y-4">
          {pendingNGOs.map((ngo) => (
            <li
              key={ngo._id}
              className="p-4 bg-white shadow rounded flex justify-between"
            >
              <div>
                <p>
                  <strong>Name:</strong> {ngo.name}
                </p>
                <p>
                  <strong>Organization:</strong> {ngo.organizationName}
                </p>
              </div>
              <div className="space-x-2">
                <button
                  className="bg-green-500 text-white px-3 py-1 rounded"
                  onClick={() => handleApprove(ngo._id)}
                >
                  Approve
                </button>
                <button
                  className="bg-red-500 text-white px-3 py-1 rounded"
                  onClick={() => handleReject(ngo._id)}
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminDashboard;
