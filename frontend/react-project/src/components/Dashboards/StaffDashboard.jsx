import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { MapPin, Send } from 'lucide-react';
import StatusTimeline from '../common/StatusTimeline';

export default function StaffDashboard({ reports, user }) {

  const [activeTask, setActiveTask] = useState(null);
  const [solution, setSolution] = useState('');
  const [cost, setCost] = useState('');

  const myTasks = reports.filter(
    r => r.assignedTo === user.uid && r.status === 'Assigned'
  );

  const submitUpdate = async (e) => {
    e.preventDefault();
    if (!activeTask) return;

    await updateDoc(
      doc(db, 'artifacts', 'campus-watch-erp', 'public', 'data', 'reports', activeTask.id),
      {
        staffSolution: solution,
        costEstimate: cost,
        status: 'In Progress',
        history: [
          ...(activeTask.history || []),
          {
            status: 'In Progress',
            time: new Date().toISOString()
          }
        ]
      }
    );

    setActiveTask(null);
    setSolution('');
    setCost('');
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white p-6">
      <div className="max-w-6xl mx-auto space-y-8">

        <h2 className="text-3xl font-bold">Staff Dashboard</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* TASK LIST */}
          <div className="space-y-4">
            {myTasks.length > 0 ? (
              myTasks.map((t) => (
                <div
                  key={t.id}
                  onClick={() => setActiveTask(t)}
                  className={`p-4 rounded-xl cursor-pointer border backdrop-blur-xl bg-white/5 ${
                    activeTask?.id === t.id
                      ? 'border-blue-500'
                      : 'border-white/10'
                  }`}
                >
                  <h3 className="font-bold text-blue-400">
                    {t.issueCategory} → {t.issueLabel}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    {t.originalImageUrl && (
                    <img
                      src={t.originalImageUrl}
                      className="rounded mt-2 h-28 w-full object-cover"
                    />
                  )}
                  {/* 🔥 ADD HERE */}
                  {t.imageUrl && (
                    <img
                      src={t.imageUrl}
                      className="rounded mt-2 h-28 w-full object-cover"
                    />
                  )}
                  </div>
                  <p className="text-sm text-gray-400 flex items-center gap-1">
                    <MapPin size={14} /> {t.location}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-gray-400 text-center">
                No tasks assigned
              </div>
            )}
          </div>

          {/* TASK DETAILS */}
          <div>
            {activeTask ? (
              <form
                onSubmit={submitUpdate}
                className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4"
              >
                <h3 className="text-xl font-bold">Update Task</h3>
                <div className="grid grid-cols-2 gap-3">

                  {activeTask?.originalImageUrl && (
                    <img src={activeTask.originalImageUrl} className="rounded-xl" />
                  )}

                  {activeTask.imageUrl && (
                    <img src={activeTask.imageUrl} className="rounded-xl" />
                  )}

                </div>
                <p className="text-blue-400 text-sm">
                  {activeTask.issueCategory} → {activeTask.issueLabel}
                </p>
                {/* ✅ TIMELINE */}
                <div className="mt-4 mb-4">
                  <StatusTimeline history={activeTask.history} />
                </div>
                <textarea
                  placeholder="Enter solution..."
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  className="w-full p-3 rounded bg-white/10 border border-white/10"
                  required
                />

                <input
                  type="number"
                  placeholder="Cost estimate"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full p-3 rounded bg-white/10 border border-white/10"
                  required
                />

                <button
                  type="submit"
                  className="w-full bg-blue-600 py-3 rounded-xl flex justify-center items-center gap-2 hover:scale-105 transition"
                >
                  Submit <Send size={16} />
                </button>
              </form>
            ) : (
              <div className="text-gray-400 text-center">
                Select a task
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}