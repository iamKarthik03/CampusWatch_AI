import MapView from '../MapView';
import React, { useState, useRef } from 'react';
import { db } from '../../firebase/config';
import { API_BASE } from '../../services/api';
import { addDoc, collection, serverTimestamp, updateDoc, doc, onSnapshot } from 'firebase/firestore';
import { Camera } from 'lucide-react';
import { uploadImage } from '../../utils/uploadImage';
import html2canvas from 'html2canvas';
import StatusTimeline from '../common/StatusTimeline';

export default function StudentDashboard({ reports, user }) {

  const [activeTab, setActiveTab] = useState('scanner');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [notes, setNotes] = useState({ location: '', desc: '', item: '' });
  const [originalFile, setOriginalFile] = useState(null);
  const [tier, setTier] = useState('road');
  const [assetType, setAssetType] = useState('');
  const [lostType, setLostType] = useState('lost');
  const [communityItems, setCommunityItems] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [searchText, setSearchText] = useState('');


  const previewRef = useRef();

  // 🔥 COMMUNITY REALTIME
  React.useEffect(() => {
    const unsub = onSnapshot(collection(db, 'lost_items'), (snap) => {
      setCommunityItems(
        snap.docs.map(d => ({ id: d.id, ...d.data() }))
      );
    });

    return () => unsub();
  }, []);
  const getSelectedModel = () => {
    if (tier === 'road') return 'road';
    if (tier === 'cracks') return 'cracks';
    if (tier === 'assets') return assetType || 'general';
    return 'general';
  };

  const getLocation = () =>
    new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        }),
        () => resolve(null)
      );
    });

  const handleScan = async () => {
    if (tier === 'assets' && !assetType) {
      alert("Select asset type");
      return;
    }

    if (!file) return;

    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch(`${API_BASE}/detect/${getSelectedModel()}`, {
        method: 'POST',
        body: fd
      });

      const data = await res.json();
      setReportData(data.results);

    } catch {
      alert("Backend error");
    } finally {
      setLoading(false);
    }
  };

  const submitFinal = async () => {

    const coords = await getLocation();

    let imageUrl = "";
    let originalImageUrl = "";

    if (originalFile) {
      originalImageUrl = await uploadImage(originalFile);
    }

    // 🔥 SAVE IMAGE WITH BOUNDING BOXES
    if (previewRef.current) {
      const canvas = await html2canvas(previewRef.current);

      const blob = await new Promise(resolve =>
        canvas.toBlob(resolve)
      );

      const fileWithBoxes = new File(
        [blob],
        "annotated.png",
        { type: "image/png" }
      );

      imageUrl = await uploadImage(fileWithBoxes);
    }

    const issueCategory = tier;
    const issueLabel = reportData?.[0]?.label || assetType || "General";

    // 🔥 SEPARATE LOST & ISSUE
      if (activeTab === 'lost') {
        const coords = await getLocation();
        await addDoc(
          collection(db, 'lost_items'),
          {
            type: 'lost_item',
            itemName: notes.item,
            location: notes.location,
            description: notes.desc,
            imageUrl: originalImageUrl,
            lostType,
            claimed: false,
            claimedBy: null,
            coords,
            reporterId: user.uid,
            reporterEmail: user.email,
            timestamp: serverTimestamp()
          }
        );

      } else {

        await addDoc(
          collection(db, 'artifacts', 'campus-watch-erp', 'public', 'data', 'reports'),
          {
            type: 'issue',
            detections: reportData,
            imageUrl,
            originalImageUrl,
            issueCategory,
            issueLabel,
            location: notes.location,
            description: notes.desc,
            coords,
            reporterId: user.uid,
            reporterEmail: user.email,
            status: 'Pending',
            timestamp: serverTimestamp(),
            history: [
              { status: 'Pending', time: new Date().toISOString() }
            ]
          }
        );

      }

    setReportData(null);
    setPreview(null);
    setFile(null);
    setOriginalFile(null);
    setNotes({ location: '', desc: '', item: '' });
    setActiveTab('history');
  };

  const myReports = reports
    .filter(r => r.reporterId === user.uid)
    .sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));

  return (
    <div className="min-h-screen bg-[#0F172A] text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* TABS */}
        <div className="flex bg-white/10 p-2 rounded-2xl mb-8 justify-center gap-2">
          {['scanner', 'lost','community', 'history', 'map'].map(tab => (
            <button key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl ${
                activeTab === tab ? 'bg-blue-600' : 'text-gray-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* SCANNER */}
        {activeTab === 'scanner' && (
          <div className="grid md:grid-cols-2 gap-8">

            <div>
              <div className="flex gap-2 mb-4">
                {['road','cracks','assets'].map(t => (
                  <button key={t}
                    onClick={() => { setTier(t); setAssetType(''); }}
                    className={`px-4 py-2 rounded ${
                      tier === t ? 'bg-blue-600' : 'bg-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {tier === 'assets' && (
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {['fan','computer','chair','switch','window','general'].map(type => (
                    <button key={type}
                      onClick={() => setAssetType(type)}
                      className={`px-3 py-2 rounded ${
                        assetType === type ? 'bg-blue-600' : 'bg-white/10'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              )}

              <div className="bg-white/5 p-6 rounded-2xl">

                <label className="border-2 border-dashed p-8 flex flex-col items-center cursor-pointer">
                  <Camera />
                  Upload
                  {/* 🔥 CAMERA INPUT */}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    id="cameraInput"
                    onChange={(e)=>{
                      const f = e.target.files[0];
                      if (!f) return;

                      setFile(f);
                      setOriginalFile(f);
                      setPreview(URL.createObjectURL(f));
                    }}
                  />

                  {/* 🔥 GALLERY INPUT */}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="galleryInput"
                    onChange={(e)=>{
                      const f = e.target.files[0];
                      if (!f) return;

                      setFile(f);
                      setOriginalFile(f);
                      setPreview(URL.createObjectURL(f));
                    }}
                  />

                  {/* 🔥 BUTTONS */}
                  <div className="flex justify-center gap-4">

                    <label
                      htmlFor="cameraInput"
                      className="bg-blue-600 px-4 py-2 rounded-xl cursor-pointer"
                    >
                      📷 Camera
                    </label>

                    <label
                      htmlFor="galleryInput"
                      className="bg-white/10 px-4 py-2 rounded-xl cursor-pointer"
                    >
                      📁 Gallery
                    </label>

                  </div>
                </label>

                {preview && (
                  <div ref={previewRef} className="relative mt-4">
                    <img src={preview} className="rounded-xl w-full" />

                    {reportData?.map((d,i)=>(
                      <div key={i}
                        className="absolute border-2 border-red-500"
                        style={{
                          left:`${d.bbox[0]}%`,
                          top:`${d.bbox[1]}%`,
                          width:`${d.bbox[2]-d.bbox[0]}%`,
                          height:`${d.bbox[3]-d.bbox[1]}%`
                        }}
                      >
                        <span className="bg-red-500 text-xs px-1">{d.label}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button onClick={handleScan}
                  className="mt-4 w-full bg-blue-600 py-3 rounded">
                  {loading ? 'Processing...' : 'Analyze'}
                </button>

              </div>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl">
              {reportData ? (
                <>
                  <p className="text-blue-400">
                    {tier} → {reportData?.[0]?.label}
                  </p>

                  <input placeholder="Location"
                    value={notes.location}
                    onChange={e=>setNotes({...notes,location:e.target.value})}
                    className="w-full mt-2 p-2 bg-white/10"
                  />

                  <textarea placeholder="Description"
                    value={notes.desc}
                    onChange={e=>setNotes({...notes,desc:e.target.value})}
                    className="w-full mt-2 p-2 bg-white/10"
                  />

                  <button onClick={submitFinal}
                    className="mt-3 w-full bg-green-600 py-2 rounded">
                    Submit
                  </button>
                </>
              ) : <p>No result</p>}
            </div>

          </div>
        )}

        {/* LOST & FOUND */}
        {activeTab === 'lost' && (
          <div className="max-w-xl mx-auto bg-white/5 p-6 rounded-2xl space-y-4">
            
            <h3 className="text-xl font-bold text-blue-400">
              Report Lost / Found Item
            </h3>

            <input
              placeholder="Item Name"
              value={notes.item}
              onChange={e => setNotes({ ...notes, item: e.target.value })}
              className="w-full p-3 bg-white/10 rounded"
            />
            {/* 🔥 IMAGE UPLOAD FOR LOST */}
            <label className="border-2 border-dashed p-6 flex flex-col items-center cursor-pointer bg-white/5 rounded-xl">
              Upload Item Image
              {/* 🔥 CAMERA INPUT */}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  id="cameraInput"
                  onChange={(e)=>{
                    const f = e.target.files[0];
                    if (!f) return;

                    setFile(f);
                    setOriginalFile(f);
                    setPreview(URL.createObjectURL(f));
                  }}
                />

                {/* 🔥 GALLERY INPUT */}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  id="galleryInput"
                  onChange={(e)=>{
                    const f = e.target.files[0];
                    if (!f) return;

                    setFile(f);
                    setOriginalFile(f);
                    setPreview(URL.createObjectURL(f));
                  }}
                />

                {/* 🔥 BUTTONS */}
                <div className="flex justify-center gap-4">

                  <label
                    htmlFor="cameraInput"
                    className="bg-blue-600 px-4 py-2 rounded-xl cursor-pointer"
                  >
                    📷 Camera
                  </label>

                  <label
                    htmlFor="galleryInput"
                    className="bg-white/10 px-4 py-2 rounded-xl cursor-pointer"
                  >
                    📁 Gallery
                  </label>

                </div>
            </label>

            {/* PREVIEW */}
            {preview && (
              <img src={preview} className="rounded-xl mt-2" />
            )}
            <input
              placeholder="Location Found"
              value={notes.location}
              onChange={e => setNotes({ ...notes, location: e.target.value })}
              className="w-full p-3 bg-white/10 rounded"
            />

            <textarea
              placeholder="Description"
              value={notes.desc}
              onChange={e => setNotes({ ...notes, desc: e.target.value })}
              className="w-full p-3 bg-white/10 rounded"
            />

            <button
              onClick={submitFinal}
              className="w-full bg-green-600 py-3 rounded-xl"
            >
              Submit Lost Item
            </button>

          </div>
        )}
        {/* 🔥 COMMUNITY TAB */}
        {activeTab === 'community' && (
          <div>

            {/* 🔍 SEARCH + FILTER */}
            <div className="flex gap-3 mb-4">
              <input
                placeholder="Search item..."
                value={searchText}
                onChange={(e)=>setSearchText(e.target.value)}
                className="bg-white/10 p-2 rounded"
              />

              {['all','lost','found'].map(type=>(
                <button key={type}
                  onClick={()=>setFilterType(type)}
                  className={`px-3 py-2 rounded ${
                    filterType===type ? 'bg-blue-600' : 'bg-white/10'
                  }`}>
                  {type}
                </button>
              ))}
            </div>

            {/* ITEMS */}
            <div className="grid md:grid-cols-2 gap-6">

              {communityItems
                .filter(item => {
                  // 🔥 FILTER LOGIC FIX
                  if (filterType === 'lost') {
                    return item.lostType === 'lost' && !item.claimed;
                  }

                  if (filterType === 'found') {
                    return item.lostType === 'found' || item.claimed;
                  }
                  if (searchText && !item.itemName?.toLowerCase().includes(searchText.toLowerCase())) return false;
                  return true;
                })
                .map(item => (

                <div key={item.id} className="bg-white/5 p-5 rounded-2xl space-y-3">

                  {/* 🔥 BADGE */}
                  <span className={`px-2 py-1 text-xs rounded ${
                    item.claimed
                      ? 'bg-green-600'
                      : item.lostType === 'lost'
                      ? 'bg-red-500'
                      : 'bg-green-500'
                  }`}>
                    {item.claimed ? 'CLAIMED' : item.lostType.toUpperCase()}
                  </span>

                  <h3 className="text-blue-400 font-bold">
                    {item.itemName}
                  </h3>

                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      className="rounded-xl w-full h-40 object-cover border border-white/10"
                    />
                  )}
                  {item.claimed && (
                  <p className="text-green-400 font-bold">
                    ✅ Claimed by owner
                  </p>
                )}
                  <p className="text-sm text-gray-300">{item.location}</p>
                  <p className="text-xs text-gray-400">{item.description}</p>

                  {!item.claimed ? (
                    <button
                      onClick={async () => {
                        await updateDoc(doc(db, 'lost_items', item.id), {
                          claimed: true,
                          claimedBy: user.uid,
                          
                        });
                      }}
                      className="bg-green-600 px-3 py-2 rounded"
                    >
                      Mark as Collected
                    </button>
                  ) : (
                    <p className="text-green-400 font-bold">
                      Collected ✅
                    </p>
                  )}

                </div>
              ))}

            </div>
          </div>
        )}
        {/* HISTORY */}
        {activeTab === 'history' && (
          <div className="grid md:grid-cols-2 gap-6">
            {myReports.map((r,i)=>(
              <div key={i} className="bg-white/5 p-6 rounded-2xl">
                <h4 className="text-blue-400 font-bold">
                  {r.issueCategory} → {r.issueLabel}
                </h4>
                <div className="grid grid-cols-2 gap-2 mt-3">
                
                  {r.originalImageUrl && (
                    <img src={r.originalImageUrl} className="rounded-xl" />
                  )}

                  {r.imageUrl && (
                    <img src={r.imageUrl} className="rounded-xl" />
                  )}

                </div>

        <p className="mt-2 text-sm text-gray-300">{r.location}</p>

        {/* 🔥 STATUS WITH COLOR */}
        <p className={`text-sm font-bold mt-1 ${
          r.status === 'Resolved'
            ? 'text-green-400'
            : r.status === 'In Progress'
            ? 'text-blue-400'
            : r.status === 'Assigned'
            ? 'text-purple-400'
            : 'text-yellow-400'
        }`}>
          {r.status}
        </p>
                {/* 🔥 TIMELINE */}
        <div className="mt-4 border-t border-white/10 pt-3">
          <StatusTimeline history={r.history} />
        </div>
              </div>
            ))}
            
          </div>
        )}

        {activeTab === 'map' && (
              <MapView reports={[...myReports, ...communityItems]} />
            
          )}

      </div>
    </div>
  );
}