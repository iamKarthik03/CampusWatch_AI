import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState } from 'react';

// 🔴 LOST
const lostIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
});

// 🟢 FOUND
const foundIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
});

// 🔵 ISSUE DEFAULT (fallback)
const issueBlue = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  iconSize: [32, 32],
});

// 🔥 ISSUE STATUS ICONS
const getIssueIcon = (status) => {
  let color =
    status === 'Pending' ? 'red' :
    status === 'Assigned' ? 'orange' :
    status === 'In Progress' ? 'blue' :
    'green';

  return new L.Icon({
    iconUrl: `https://maps.google.com/mapfiles/ms/icons/${color}-dot.png`,
    iconSize: [32, 32]
  });
};

// 🔥 AUTO CENTER
function FlyToUser({ coords }) {
  const map = useMap();

  useEffect(() => {
    if (coords) {
      map.flyTo([coords.lat, coords.lng], 16);
    }
  }, [coords]);

  return null;
}

export default function MapView({ reports }) {

  const [userLoc, setUserLoc] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLoc({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      }
    );
  }, []);

  // 🔥 FILTER LOGIC (FINAL FIX)
  const filteredReports = reports.filter(r => {
    if (filter === 'all') return true;

    // 🔴 LOST → only unclaimed lost items
    if (filter === 'lost') {
      return r.type === 'lost_item' && r.lostType === 'lost' && !r.claimed;
    }

    // 🟢 FOUND → found items + claimed items
    if (filter === 'found') {
      return r.type === 'lost_item' && (r.lostType === 'found' || r.claimed);
    }

    // 🔧 ISSUE FILTER (road, cracks, assets)
    return r.issueCategory === filter;
  });

  // 🔥 ICON DECIDER (FINAL FIX)
  const getIcon = (r) => {
    if (r.type === 'lost_item') {
      // 🟢 FOUND or CLAIMED → green
      if (r.lostType === 'found' || r.claimed) {
        return foundIcon;
      }

      // 🔴 LOST → red
      return lostIcon;
    }

    // 🔧 NORMAL ISSUES
    return getIssueIcon(r.status) || issueBlue;
  };

  return (
    <div className="space-y-4">

      {/* 🔥 FILTER BAR */}
      <div className="flex gap-2 justify-center flex-wrap">
        {['all','road','cracks','assets','lost','found'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl ${
              filter === f ? 'bg-blue-600' : 'bg-white/10'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* 🔥 LEGEND */}
      <div className="flex gap-4 justify-center text-sm flex-wrap">
        <span className="text-red-400">🔴 Lost</span>
        <span className="text-green-400">🟢 Found</span>
        <span className="text-yellow-400">🔴 Pending</span>
        <span className="text-orange-400">🟠 Assigned</span>
        <span className="text-blue-400">🔵 In Progress</span>
        <span className="text-green-400">🟢 Resolved</span>
      </div>

      {/* 🔥 MAP */}
      <MapContainer
        center={[17.3850, 78.4867]}
        zoom={14}
        style={{ height: "550px", width: "100%", borderRadius: "20px" }}
      >

        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* USER LOCATION */}
        {userLoc && (
          <>
            <FlyToUser coords={userLoc} />
            <Marker position={[userLoc.lat, userLoc.lng]}>
              <Popup>You are here</Popup>
            </Marker>
          </>
        )}

        {/* 🔥 MARKERS */}
        {filteredReports.map((r, i) => {
          if (!r.coords) return null;

          return (
            <Marker
              key={i}
              position={[r.coords.lat, r.coords.lng]}
              icon={getIcon(r)}
            >
              <Popup>

                <div className="space-y-2 w-48">

                  {/* TITLE */}
                  <h4 className="font-bold text-blue-600">
                    {r.type === 'lost_item'
                      ? `${r.lostType?.toUpperCase()} → ${r.itemName}`
                      : `${r.issueCategory} → ${r.issueLabel}`}
                  </h4>

                  {/* IMAGE */}
                  {r.imageUrl && (
                    <img
                      src={r.imageUrl}
                      className="rounded"
                    />
                  )}

                  {/* LOCATION */}
                  <p className="text-sm">{r.location}</p>

                  {/* STATUS */}
                  <p className="text-xs text-gray-500">
                    {r.type === 'lost_item'
                      ? (r.claimed ? 'Collected' : 'Open')
                      : r.status}
                  </p>

                </div>

              </Popup>
            </Marker>
          );
        })}

      </MapContainer>
    </div>
  );
}