import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { MapPin } from 'lucide-react';
import { generatePDF } from '../../utils/generateReport';
import StatusTimeline from '../common/StatusTimeline';
import AdminMap from '../Admin/AdminMap';

import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis
} from "recharts";

export default function AdminDashboard({ reports, staff }) {

  const [selectedReport, setSelectedReport] = useState(null);
  const [assignTo, setAssignTo] = useState('');
  const [view, setView] = useState('list'); // 🔥 NEW

  const getStatusColor = (status) => {
    if (status === 'Resolved') return 'text-green-400';
    if (status === 'In Progress') return 'text-blue-400';
    if (status === 'Assigned') return 'text-purple-400';
    return 'text-yellow-400';
  };

  const totalReports = reports.length;
  const pending = reports.filter(r => r.status === 'Pending').length;
  const inProgress = reports.filter(r => r.status === 'In Progress').length;
  const resolved = reports.filter(r => r.status === 'Resolved').length;

  const categoryData = ['road','cracks','assets'].map(type => ({
    name: type,
    value: reports.filter(r => r.issueCategory === type).length
  }));

  const COLORS = ['#3B82F6', '#F59E0B', '#10B981'];

  const statusList = ['Pending','Assigned','In Progress','Resolved'];

  const statusData = statusList.map(status => ({
    name: status,
    value: reports.filter(r => r.status === status).length
  }));

  const handleAssign = async () => {
    if (!selectedReport || !assignTo) return;

    const staffMember = staff.find(s => s.uid === assignTo);

    await updateDoc(
      doc(db, 'artifacts', 'campus-watch-erp', 'public', 'data', 'reports', selectedReport.id),
      {
        status: 'Assigned',
        assignedTo: assignTo,
        assignedToEmail: staffMember?.email,
        history: [
          ...(selectedReport.history || []),
          { status: 'Assigned', time: new Date().toISOString() }
        ]
      }
    );

    setSelectedReport(null);
    setAssignTo('');
  };

  const markResolved = async () => {
    if (!selectedReport) return;

    await updateDoc(
      doc(db, 'artifacts', 'campus-watch-erp', 'public', 'data', 'reports', selectedReport.id),
      {
        status: 'Resolved',
        history: [
          ...(selectedReport.history || []),
          { status: 'Resolved', time: new Date().toISOString() }
        ]
      }
    );

    setSelectedReport(null);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white p-6 space-y-8">

      {/* KPI */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white/5 p-5 rounded-xl">
          <h3 className="text-gray-400 text-sm">Total</h3>
          <p className="text-2xl font-bold">{totalReports}</p>
        </div>

        <div className="bg-white/5 p-5 rounded-xl">
          <h3 className="text-gray-400 text-sm">Pending</h3>
          <p className="text-2xl font-bold text-yellow-400">{pending}</p>
        </div>

        <div className="bg-white/5 p-5 rounded-xl">
          <h3 className="text-gray-400 text-sm">In Progress</h3>
          <p className="text-2xl font-bold text-blue-400">{inProgress}</p>
        </div>

        <div className="bg-white/5 p-5 rounded-xl">
          <h3 className="text-gray-400 text-sm">Resolved</h3>
          <p className="text-2xl font-bold text-green-400">{resolved}</p>
        </div>
      </div>

      {/* CHARTS */}
      <div className="border-t border-white/10 pt-6">
        <h2 className="text-lg font-semibold mb-4">Analytics</h2>

        <div className="grid md:grid-cols-2 gap-6">

          <div className="bg-white/5 p-5 rounded-xl">
            <h3 className="mb-3 text-sm text-gray-400">Issues by Category</h3>

            <PieChart width={300} height={250}>
              <Pie data={categoryData} dataKey="value" outerRadius={90}>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </div>

          <div className="bg-white/5 p-5 rounded-xl">
            <h3 className="mb-3 text-sm text-gray-400">Status Overview</h3>

            <BarChart width={400} height={250} data={statusData}>
              <XAxis dataKey="name" stroke="#ccc" interval={0}/>
              <YAxis stroke="#ccc"/>
              <Tooltip />
              <Bar dataKey="value">
                {statusData.map((entry, index) => {
                  let color = "#3B82F6";
                  if (entry.name === "Pending") color = "#F59E0B";
                  if (entry.name === "Assigned") color = "#8B5CF6";
                  if (entry.name === "In Progress") color = "#3B82F6";
                  if (entry.name === "Resolved") color = "#10B981";
                  return <Cell key={index} fill={color} />;
                })}
              </Bar>
            </BarChart>
          </div>

        </div>
      </div>

      {/* 🔥 VIEW TOGGLE */}
      <div className="flex gap-3">
        <button
          onClick={() => setView('list')}
          className={`px-4 py-2 rounded ${
            view === 'list' ? 'bg-blue-600' : 'bg-white/10'
          }`}
        >
          List
        </button>

        <button
          onClick={() => setView('map')}
          className={`px-4 py-2 rounded ${
            view === 'map' ? 'bg-blue-600' : 'bg-white/10'
          }`}
        >
          Map
        </button>
      </div>
          
      {/* 🔥 CONDITIONAL VIEW */}
      {view === 'map' ? (
        <>
        {/* 🔥 LEGEND */}
        <div className="flex gap-4 mb-2 text-sm">
          <span className="text-yellow-400">● Pending</span>
          <span className="text-purple-400">● Assigned</span>
          <span className="text-blue-400">● In Progress</span>
          <span className="text-green-400">● Resolved</span>
        </div>
        <AdminMap
          reports={reports}
          onSelectReport={(r) => setSelectedReport(r)}
        />
        </>
      ) : (

      <div className="grid grid-cols-3 gap-6">

        {/* LIST */}
        <div className="col-span-2 space-y-3">
          {reports.map(r => (
            <div key={r.id}
              onClick={() => setSelectedReport(r)}
              className={`p-4 rounded-xl cursor-pointer ${
                selectedReport?.id === r.id
                  ? 'bg-blue-600/20 border border-blue-500'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <h3 className="text-blue-400 font-semibold">
                {r.issueCategory} → {r.issueLabel}
              </h3>

              <div className="grid grid-cols-2 gap-2 mt-2">
                {r.originalImageUrl && (
                  <img src={r.originalImageUrl} className="rounded-xl h-24 object-cover" />
                )}
                {r.imageUrl && (
                  <img src={r.imageUrl} className="rounded-xl h-24 object-cover" />
                )}
              </div>

              <p className="text-sm text-gray-400 flex gap-1 mt-2">
                <MapPin size={14}/> {r.location}
              </p>

              <p className={`text-xs font-bold ${getStatusColor(r.status)}`}>
                {r.status}
              </p>
            </div>
          ))}
        </div>

        {/* DETAILS */}
        <div>
          {selectedReport ? (
            <div className="bg-white/5 p-5 rounded-xl space-y-4">

              <div id="report-preview" className="bg-white text-black p-6 rounded-xl space-y-3">

                <h2 className="text-xl font-bold">Campus Issue Report</h2>

                <h3 className="text-blue-600 font-semibold">
                  {selectedReport.issueCategory} → {selectedReport.issueLabel}
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  {selectedReport.originalImageUrl && (
                    <img src={selectedReport.originalImageUrl} className="rounded-xl" />
                  )}
                  {selectedReport.imageUrl && (
                    <img src={selectedReport.imageUrl} className="rounded-xl" />
                  )}
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <StatusTimeline history={selectedReport.history} />
                </div>

                <p><b>Location:</b> {selectedReport.location}</p>
                <p><b>Description:</b> {selectedReport.description}</p>

                <p className={`font-bold ${getStatusColor(selectedReport.status)}`}>
                  Status: {selectedReport.status}
                </p>

                {selectedReport.assignedToEmail && (
                  <p><b>Assigned To:</b> {selectedReport.assignedToEmail}</p>
                )}

                {selectedReport.staffSolution && (
                  <p><b>Solution:</b> {selectedReport.staffSolution}</p>
                )}

                {selectedReport.costEstimate && (
                  <p><b>Cost:</b> ₹{selectedReport.costEstimate}</p>
                )}

              </div>

              {selectedReport.status === 'Pending' && (
                <>
                  <select
                    value={assignTo}
                    onChange={(e)=>setAssignTo(e.target.value)}
                    className="w-full text-black p-2 rounded"
                  >
                    <option value="">Select Staff</option>
                    {staff.map(s=>(
                      <option key={s.uid} value={s.uid}>{s.email}</option>
                    ))}
                  </select>

                  <button
                    onClick={handleAssign}
                    className="w-full bg-blue-600 py-2 rounded-xl"
                  >
                    Assign
                  </button>
                </>
              )}

              {selectedReport.status === 'In Progress' && (
                <button
                  onClick={markResolved}
                  className="w-full bg-green-600 py-2 rounded-xl"
                >
                  Approve & Mark Resolved
                </button>
              )}

              <button
                onClick={() => generatePDF("report-preview")}
                className="w-full bg-purple-600 py-2 rounded-xl"
              >
                Download PDF
              </button>

            </div>
          ) : (
            <div className="text-gray-400 text-center">
              Select a report
            </div>
          )}
        </div>

      </div>
      )}

    </div>
  );
}