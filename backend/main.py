import uvicorn
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
import firebase_admin
from firebase_admin import credentials, firestore
import io
from PIL import Image
import os


app = FastAPI(title="CampusWatch Pro: Enterprise AI Gateway")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_basic_remediation(label):
    suggestions = {
        "pothole": "Use bituminous patching to repair the surface.",
        "crack": "Apply epoxy injection or sealing method.",
        "asset_damage": "Inspect and replace damaged components."
    }
    return suggestions.get(label, "General maintenance required.")


# --- 2. MULTI-MODEL ORCHESTRATION ---
MODELS_CONFIG = {
    "road_v1": "best_road_v1.pt", "road_v2": "best_road_v2.pt",
    "crack_s": "crack_structural.pt", "crack_p": "crack_pavement.pt",
    "chair": "chair_model.pt", "computer": "computer.pt",
    "fan": "fans.pt", "switch": "switch.pt",
    "window": "windows.pt", "general": "yolov8n.pt"
}

loaded_models = {}
for key, path in MODELS_CONFIG.items():
    if os.path.exists(path):
        loaded_models[key] = YOLO(path)
    else:
        loaded_models[key] = YOLO("yolov8n.pt")

# --- 3. CLOUD PERSISTENCE ---
try:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
    db = firestore.client()
except Exception: pass

@app.post("/detect/{tier}")
async def detect_tiered(tier: str, file: UploadFile = File(...)):
    try:
        # Determine which models to run based on requested Tier
        target_keys = []
        if tier == "road": target_keys = ["road_v1", "road_v2"]
        elif tier == "cracks": target_keys = ["crack_s", "crack_p"]
        elif tier == "general": target_keys = ["general"]
        else: target_keys = [tier]

        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        w, h = image.size
        
        all_results = []
        for key in target_keys:
            model = loaded_models.get(key)
            results = model(image, verbose=False)
            for r in results:
                for box in r.boxes:
                    label = model.names[int(box.cls)]
                    conf = float(box.conf)
                    coords = box.xyxy[0].tolist()
                    
                    # Normalize bbox to % for responsive frontend rendering
                    bbox_pct = [(coords[0]/w)*100, (coords[1]/h)*100, (coords[2]/w)*100, (coords[3]/h)*100]
                    
                    # Get Deep Reasoning
                    ai_solution = get_basic_remediation(label)
                    
                    all_results.append({
                        "label": label,
                        "confidence": conf,
                        "bbox": bbox_pct,
                        "ai_solution": ai_solution
                    })

        all_results.sort(key=lambda x: x['confidence'], reverse=True)
        return {"status": "success", "results": all_results[:3]}
    except Exception as e:
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)