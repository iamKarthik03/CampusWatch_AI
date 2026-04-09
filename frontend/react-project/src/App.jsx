import React, { useState, useEffect } from 'react';
import AuthScreen from './components/Auth/AuthScreen';
import TopNav from './components/Layout/TopNav';
import AdminDashboard from './components/Dashboards/AdminDashboard';
import StaffDashboard from './components/Dashboards/StaffDashboard';
import StudentDashboard from './components/Dashboards/StudentDashboard';
import LandingPage from './components/LandingPage';

import { auth, db } from './firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, onSnapshot } from 'firebase/firestore';

const appId = 'campus-watch-erp';

function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [reports, setReports] = useState([]);
  const [allStaff, setAllStaff] = useState([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [showLanding, setShowLanding] = useState(!localStorage.getItem("visited"));

  const [loading, setLoading] = useState(true); // 🔥 IMPORTANT

  // 🔥 AUTH HANDLER (FIXED)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      try {
        if (u) {
          const userRef = doc(db, 'artifacts', appId, 'users', u.uid);
          const userDoc = await getDoc(userRef);

          if (userDoc.exists()) {
            const data = userDoc.data();
            setRole(data.role || 'user');
          } else {
            console.warn("User doc missing → defaulting to user");
            setRole('user');
          }

          setUser(u);
        } else {
          setUser(null);
          setRole(null);
        }
      } catch (err) {
        console.error("Auth error:", err);
        setUser(u);
        setRole('user');
      } finally {
        setLoading(false); // 🔥 VERY IMPORTANT
      }
    });

    return () => unsub();
  }, []);

  // 🔥 REALTIME LISTENERS
  useEffect(() => {
    if (!user || !role) return;

    const reportsRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'reports'
    );

    const unsubReports = onSnapshot(reportsRef, (snap) => {
      setReports(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    let unsubStaff = null;

    if (role === 'admin') {
      const usersRef = collection(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'users'
      );

      unsubStaff = onSnapshot(usersRef, (snap) => {
        setAllStaff(
          snap.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(u => u.role === 'staff')
        );
      });
    }

    return () => {
      unsubReports();
      if (unsubStaff) unsubStaff();
    };

  }, [user, role]);

  // 🔥 WAIT UNTIL AUTH IS READY
if (loading) {
  return (
    <div className="h-screen flex items-center justify-center bg-[#0F172A] text-white">
      Loading...
    </div>
  );
}

// 🔥 SHOW LANDING ONLY IF USER NOT LOGGED IN
if (!user && showLanding) {
  return (
    <LandingPage
      onEnter={(register) => {
        localStorage.setItem("visited", "true");
        setIsRegistering(register);
        setShowLanding(false);
      }}
    />
  );
}

// 🔥 SHOW AUTH AFTER LANDING
if (!user) {
  return (
    <AuthScreen
      isRegistering={isRegistering}
      setIsRegistering={setIsRegistering}
    />
  );
}

  // 🔥 MAIN DASHBOARD
  return (
    <>
      <TopNav user={user} role={role} />

      {role === 'admin' && (
        <AdminDashboard reports={reports} staff={allStaff} />
      )}

      {role === 'staff' && (
        <StaffDashboard reports={reports} user={user} />
      )}

      {(role === 'user' || role === 'student') && (
        <StudentDashboard reports={reports} user={user} />
      )}
    </>
  );
}

export default App;