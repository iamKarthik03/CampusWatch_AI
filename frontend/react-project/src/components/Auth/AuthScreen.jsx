import React, { useState } from 'react';
import { User, Lock, ChevronRight, ShieldCheck } from 'lucide-react';
import { auth, db } from '../../firebase/config';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { TypeAnimation } from 'react-type-animation';

const appId = 'campus-watch-erp';

export default function AuthScreen({ isRegistering, setIsRegistering }) {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regRole, setRegRole] = useState('user');
  const [dept, setDept] = useState('');

  // 🔥 EMAIL/PASSWORD LOGIN
  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);

        const userData = {
          email,
          role: regRole,
          department: regRole === 'admin' ? 'Admin' : (dept || 'General'),
          uid: cred.user.uid
        };

        await setDoc(doc(db, 'artifacts', appId, 'users', cred.user.uid), userData);
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', cred.user.uid), userData);

      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      alert("Access Denied: " + err.message);
    }
  };

  // 🔥 GOOGLE LOGIN (FIXED)
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const user = result.user;

      const userData = {
        email: user.email,
        role: 'user',
        department: 'General',
        uid: user.uid
      };

      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid),
        userData,
        { merge: true }
      );

      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'users', user.uid),
        userData,
        { merge: true }
      );

    } catch (err) {
      alert("Google Login Failed: " + err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F172A] p-6 relative overflow-hidden">

      {/* Background glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[150px] rounded-full"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 blur-[150px] rounded-full"></div>

      <div className="bg-white/5 backdrop-blur-2xl p-10 md:p-14 rounded-[3.5rem] border border-white/10 w-full max-w-lg shadow-2xl relative z-10">

        {/* Header */}
        <div className="flex flex-col items-center mb-10">
          <div className="bg-blue-600 p-5 rounded-3xl shadow-2xl mb-6">
            <ShieldCheck size={48} className="text-white" />
          </div>

          <h2 className="text-4xl font-black italic text-white text-center">
            CampusWatch <br/>
            <span className="text-blue-400 font-medium">Enterprise ERP</span>
          </h2>

          <div className="text-center mt-4 text-blue-300 text-sm">
            <TypeAnimation
              sequence={[
                "Report campus issues instantly",
                2000,
                "Track maintenance in real-time",
                2000,
                "Smart infrastructure monitoring",
                2000,
              ]}
              speed={50}
              repeat={Infinity}
            />
          </div>
        </div>

        {/* FORM */}
        <form onSubmit={handleAuth} className="space-y-5">

          {/* Email */}
          <div className="relative">
            <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              required
              placeholder="Campus Email Address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-5 pl-14 rounded-2xl text-white outline-none"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-5 pl-14 rounded-2xl text-white outline-none"
            />
          </div>

          {/* REGISTER FIELDS */}
          {isRegistering && (
            <div className="grid grid-cols-2 gap-4">

              <select
                value={regRole}
                onChange={e => setRegRole(e.target.value)}
                className="bg-white/10 p-4 rounded-xl text-white border border-white/20"
              >
                <option className="text-black" value="user">User</option>
                <option className="text-black" value="staff">Maintenance Staff</option>
                <option className="text-black" value="admin">Admin</option>
              </select>

              {regRole !== 'admin' && (
                <input
                  placeholder="Department"
                  value={dept}
                  onChange={e => setDept(e.target.value)}
                  className="bg-white/10 p-4 rounded-xl text-white border border-white/20"
                />
              )}

            </div>
          )}

          {/* MAIN BUTTON */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold flex justify-center items-center gap-2 hover:bg-blue-700 transition"
          >
            {isRegistering ? 'Register' : 'Login'}
            <ChevronRight />
          </button>

        </form>

        {/* OR */}
        <div className="text-center text-gray-400 my-4">OR</div>

        {/* GOOGLE BUTTON */}
        <button
          onClick={handleGoogleLogin}
          type="button"
          className="w-full bg-white text-black py-4 rounded-2xl font-semibold flex justify-center items-center gap-2 hover:bg-gray-200 transition"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="google"
            className="w-5 h-5"
          />
          Continue with Google
        </button>

        {/* TOGGLE */}
        <p className="text-center text-slate-400 mt-6">
          {isRegistering ? 'Already have an account?' : 'New here?'}
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-blue-400 ml-2 hover:underline"
          >
            {isRegistering ? 'Login' : 'Register'}
          </button>
        </p>

      </div>
    </div>
  );
}