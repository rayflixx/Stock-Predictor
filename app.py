import os
import cv2
import numpy as np
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from ultralytics import YOLO
import base64
from PIL import Image
import io

app = Flask(__name__)
CORS(app)

# Load the YOLOv8 model
model = YOLO("yolov8n.pt")

def process_traffic_image(image_bytes):
    # Convert bytes to numpy array
    nparr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    h, w, _ = image.shape

    # Run YOLOv8 detection
    results = model(image, conf=0.4)
    
    required_classes = ["car", "motorcycle", "truck"]
    lanes = {"North": 0, "South": 0, "East": 0, "West": 0}
    
    for r in results:
        for box in r.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            cls_id = int(box.cls[0])
            label = r.names[cls_id]
            
            if label in required_classes:
                # Calculate center of the bounding box
                cx = (x1 + x2) // 2
                cy = (y1 + y2) // 2
                
                # Logic from docx: Assign lane based on position
                if cy < h//2 and abs(cx - w//2) < w//4:
                    lanes["North"] += 1
                elif cy > h//2 and abs(cx - w//2) < w//4:
                    lanes["South"] += 1
                elif cx > w//2:
                    lanes["East"] += 1
                else:
                    lanes["West"] += 1
                
                # Draw bounding box
                cv2.rectangle(image, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(image, label, (x1, y1 - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 0), 2)

    # Determine Active Lane and Timer
    active_lane = max(lanes, key=lanes.get)
    vehicle_count = lanes[active_lane]
    
    if vehicle_count <= 5:
        timer = 10 # seconds
        level = "Normal"
    elif vehicle_count <= 15:
        timer = 20
        level = "Moderate"
    else:
        timer = 30
        level = "Heavy"

    # Encode annotated image to base64
    _, buffer = cv2.imencode('.jpg', image)
    img_base64 = base64.b64encode(buffer).decode('utf-8')
    
    return {
        "lanes": lanes,
        "active_lane": active_lane,
        "timer": timer,
        "traffic_level": level,
        "image": img_base64
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/process', methods=['POST'])
def process():
    if 'image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400
    
    file = request.files['image']
    img_bytes = file.read()
    
    result = process_traffic_image(img_bytes)
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
