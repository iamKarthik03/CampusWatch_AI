# 🚀 CampusWatch AI

An AI-powered smart campus monitoring system that detects infrastructure issues, visualizes them on a live map, and provides a community-driven Lost & Found platform.

---

## 🔥 Key Features

### 🧠 AI-Based Issue Detection
- Detects:
  - Road damages
  - Structural cracks
  - Campus assets (fan, chair, computer, etc.)
- Uses YOLO models for object detection
- Displays bounding boxes on detected issues

---

### 📍 Live Map Integration
- Real-time issue visualization using Leaflet
- Smart color-coded markers:
  - 🔴 Pending
  - 🟣 Assigned
  - 🔵 In Progress
  - 🟢 Resolved
- User location tracking
- Admin heatmap for issue density analysis

---

### 👥 Role-Based Dashboards

#### 👤 Student
- Upload images (Camera + Gallery)
- AI detection preview
- Submit reports with location & description
- Lost & Found community system
- Track issue history with timeline

#### 🧑‍🔧 Staff
- View assigned tasks
- Update solution & cost
- Change status to "In Progress"

#### 🧑‍💼 Admin
- Assign issues to staff
- View analytics dashboard (charts)
- Monitor system via heatmap
- Approve and mark issues as resolved
- Download PDF reports

---

### 📦 Lost & Found System
- Community-driven platform
- Post LOST / FOUND items
- Search items
- Mark items as collected
- Map integration with:
  - 🔴 Lost items
  - 🟢 Found items

---

### 📄 Report Generation
- Generate PDF reports with:
  - Issue details
  - Images (original + AI annotated)

---

### 🔐 Authentication
- Firebase Authentication
- Google Login support

---

## 🏗️ Tech Stack

| Layer | Technology |
|------|--------|
| Frontend | React + Tailwind CSS |
| Backend | FastAPI |
| AI Model | YOLOv8 |
| Database | Firebase Firestore |
| Auth | Firebase Auth |
| Maps | Leaflet |
| Image Hosting | Cloudinary |
| Charts | Recharts |

---

## 📁 Project Structure


Majorproject/
├── backend/
│ ├── main.py
│ └── (models not included)
│
├── frontend/
│ └── react-project/
│ ├── src/
│ ├── public/
│ ├── package.json
│
├── docs/
│ ├── architecture.png
│ ├── flow_issue.png
│ ├── flow_lost.png
│
├── .gitignore
└── README.md


---

## ⚠️ Important Notes

- YOLO model files (`.pt`) are **not included** due to size constraints.
- Place trained models inside `backend/` before running the server.
- Firebase service keys are not included for security reasons.

---

## 🚀 How to Run the Project

---

### 🔹 1. Clone the Repository

```bash
git clone https://github.com/your-username/CampusWatch-AI.git
cd CampusWatch-AI
🔹 2. Setup Frontend
cd frontend/react-project
npm install
🔹 3. Create Environment File

Create .env inside:

frontend/react-project/.env

Add:

VITE_API_KEY=your_key
VITE_AUTH_DOMAIN=your_domain
VITE_PROJECT_ID=your_project
VITE_STORAGE_BUCKET=your_bucket
VITE_MSG_ID=your_msg
VITE_APP_ID=your_app
🔹 4. Run Frontend
npm run dev
🔹 5. Setup Backend
cd ../../backend
pip install -r requirements.txt
🔹 6. Add YOLO Models

Place model files inside:

backend/

Example:

yolov8n.pt
crack_pavement.pt
🔹 7. Run Backend
python main.py