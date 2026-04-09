import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet.heat';

function HeatmapLayer({ reports }) {
  const map = useMap();

  useEffect(() => {
    const heatData = reports
      .filter(r => r.coords)
      .map(r => [r.coords.lat, r.coords.lng, 0.6]);

    if (!heatData.length) return;

    const heat = L.heatLayer(heatData, {
      radius: 30,
      blur: 25,
      maxZoom: 17,
    });

    heat.addTo(map);

    return () => {
      map.removeLayer(heat);
    };
  }, [reports, map]);

  return null;
}

export default function AdminMap({ reports, onSelectReport }) {

  return (
    
    <MapContainer
      center={[17.3850, 78.4867]}
      zoom={15}
      style={{ height: "500px", width: "100%", borderRadius: "20px" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
        
      {/* 🔥 HEATMAP */}
      <HeatmapLayer reports={reports} />
        
      {/* 🔥 MARKERS */}
      {reports.map((r, i) => {
        if (!r.coords) return null;
            const getMarkerIcon = (status) => {
            let color = "blue";

            if (status === "Pending") color = "orange";
            if (status === "Assigned") color = "violet";
            if (status === "In Progress") color = "blue";
            if (status === "Resolved") color = "green";

            return new L.Icon({
                iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
                shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
            });
            };
        return (
          <Marker icon={getMarkerIcon(r.status)}
            key={i}
            position={[r.coords.lat, r.coords.lng]}
            eventHandlers={{
              click: () => onSelectReport(r)
            }}
          >
            <Popup>
              <strong>{r.issueLabel}</strong>
              <br />
              {r.location}
              <br />
              Status: {r.status}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}