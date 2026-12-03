import tensorflow as tf
from pathlib import Path

# Get the backend directory
BASE_DIR = Path(__file__).resolve().parent

# Set the model path
MODEL_PATH = BASE_DIR / "models" / "crop_identifier_mobilenetv2.keras"

print("Loading AgroVision Crop Identification Model...")

try:
    crop_model = tf.keras.models.load_model(MODEL_PATH)

    print("\nModel loaded successfully!")
    print("Input shape:", crop_model.input_shape)
    print("Output shape:", crop_model.output_shape)

    crop_classes = ["Maize", "Potato", "Tomato"]

    print("\nSupported crop classes:")
    for crop in crop_classes:
        print("-", crop)

except Exception as error:
    print("\nModel loading failed!")
    print("Error:", error)