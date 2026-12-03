from pathlib import Path

import numpy as np
import tensorflow as tf

from PIL import Image
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# --------------------------------------------------
# FastAPI application
# --------------------------------------------------

app = FastAPI(
    title="AgroVision API",
    description="AI-based crop pest and disease detection backend",
    version="1.0.0"
)


# --------------------------------------------------
# Allow frontend to communicate with backend
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Model paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"


# --------------------------------------------------
# Load trained models
# --------------------------------------------------

print("Loading AgroVision models...")

models = {
    "tomato": tf.keras.models.load_model(
        MODEL_DIR / "tomato_mobilenetv2_best.keras"
    ),
    "potato": tf.keras.models.load_model(
        MODEL_DIR / "potato_mobilenetv2_best.keras"
    ),
    "maize": tf.keras.models.load_model(
        MODEL_DIR / "maize_mobilenetv2_best.keras"
    )
}

print("All models loaded successfully!")


# --------------------------------------------------
# Class names
# --------------------------------------------------

class_names = {
    "tomato": [
        "Bacterial_Spot",
        "Early_Blight",
        "Healthy",
        "Late_Blight",
        "Leaf_Mold",
        "Spider_Mites",
        "Tuta_Absoluta",
        "White_Flies"
    ],

    "potato": [
        "Early_Blight",
        "Healthy",
        "Late_Blight"
    ],

    "maize": [
        "Fall_Army_Worm",
        "Healthy",
        "Herbicide_Burn",
        "Multiple",
        "Zinc_Deficiency"
    ]
}


# --------------------------------------------------
# Human-readable names
# --------------------------------------------------

display_names = {
    "Bacterial_Spot": "Bacterial Spot",
    "Early_Blight": "Early Blight",
    "Healthy": "Healthy",
    "Late_Blight": "Late Blight",
    "Leaf_Mold": "Leaf Mold",
    "Spider_Mites": "Spider Mites",
    "Tuta_Absoluta": "Tuta Absoluta",
    "White_Flies": "White Flies",
    "Fall_Army_Worm": "Fall Army Worm",
    "Herbicide_Burn": "Herbicide Burn",
    "Multiple": "Multiple Conditions",
    "Zinc_Deficiency": "Zinc Deficiency"
}


# --------------------------------------------------
# Health check
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "AgroVision API is running",
        "models": ["tomato", "potato", "maize"]
    }


# --------------------------------------------------
# Prediction endpoint
# --------------------------------------------------

@app.post("/predict")
async def predict(
    crop: str = Form(...),
    image: UploadFile = File(...)
):

    crop = crop.lower().strip()

    # Check crop
    if crop not in models:
        raise HTTPException(
            status_code=400,
            detail="Unsupported crop. Choose tomato, potato, or maize."
        )

    # Check file type
    if image.content_type not in [
        "image/jpeg",
        "image/png",
        "image/jpg"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Please upload a JPG or PNG image."
        )

    try:
        # Read uploaded image
        image_bytes = await image.read()

        # Convert image to RGB
        img = Image.open(
            __import__("io").BytesIO(image_bytes)
        ).convert("RGB")

        # Resize exactly like model input
        img = img.resize((224, 224))

        # Convert to NumPy array
        img_array = np.array(img, dtype=np.float32)

        # Same rescaling used during model testing
        img_array = img_array / 255.0

        # Add batch dimension
        img_array = np.expand_dims(img_array, axis=0)

        # Get correct model
        model = models[crop]

        # Prediction
        predictions = model.predict(
            img_array,
            verbose=0
        )[0]

        # Highest probability
        predicted_index = int(np.argmax(predictions))
        confidence = float(predictions[predicted_index] * 100)

        predicted_class = class_names[crop][predicted_index]

        # Application-level confidence handling
        if confidence < 40:
            status = "low_confidence"
            message = (
                "The image could not be classified with high confidence. "
                "Please upload a clear photograph of the crop or leaf."
            )
        elif confidence < 70:
            status = "moderate_confidence"
            message = (
                "The model found a possible condition, but the result "
                "should be verified with a clearer image or agricultural expert."
            )
        else:
            status = "success"
            message = "The image was classified with high model confidence."

        return {
            "crop": crop.title(),
            "condition": display_names.get(
                predicted_class,
                predicted_class
            ),
            "confidence": round(confidence, 2),
            "status": status,
            "message": message
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )