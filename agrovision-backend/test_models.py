import tensorflow as tf

models = {
    "Tomato": "models/tomato_mobilenetv2_best.keras",
    "Potato": "models/potato_mobilenetv2_best.keras",
    "Maize": "models/maize_mobilenetv2_best.keras"
}

for crop, path in models.items():
    print(f"\nLoading {crop} model...")
    
    model = tf.keras.models.load_model(path)
    
    print(f"{crop} model loaded successfully")
    print(f"Input shape: {model.input_shape}")
    print(f"Output shape: {model.output_shape}")

print("\nAll three models loaded successfully!")