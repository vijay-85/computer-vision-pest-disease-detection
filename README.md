# AgroVision
## Computer Vision Based Pest and Disease Detection System for Agricultural Crops

AgroVision is an AI-powered agricultural decision-support system designed to identify potential crop diseases, pests, and health conditions from plant images. The system uses computer vision and deep learning models to analyze uploaded images and provide a predicted crop condition, confidence score, and relevant crop-health information.

The project currently supports **Tomato, Potato, and Maize** using crop-specific MobileNetV2 models.

---

## Project Overview

Crop diseases and pest infestations can significantly affect agricultural productivity and crop quality. Traditional identification methods often rely on manual inspection and expert knowledge, which may be time-consuming and difficult to access.

AgroVision aims to make preliminary crop-health assessment more accessible through an image-based detection system. Users can upload a crop image, select the crop type, and receive a prediction from the trained deep learning model.

The system also includes a GIS-based map interface and dashboard components to support crop-health visualization and assessment review.

## Objectives

- Detect potential crop diseases and pest-related conditions from images.
- Apply computer vision and deep learning for automated classification.
- Display prediction results with confidence scores.
- Provide crop-condition descriptions, symptoms, and general recommendations.
- Support crop-health visualization through a GIS map.
- Maintain an accessible and user-friendly web interface.

## System Architecture

```text
                 User
                  |
                  v
        AgroVision Web Interface
          (Next.js / React)
                  |
                  v
        Upload Crop Image
        Select Crop Type
                  |
                  v
          FastAPI Backend
                  |
                  v
       Image Preprocessing
                  |
                  v
      Crop-Specific CNN Model
          (MobileNetV2)
                  |
                  v
       Condition Prediction
                  |
                  v
       Confidence and Status
                  |
                  v
     Crop Health Information
                  |
                  v
       Result and Dashboard
```

## Major Modules

### 1. Image Upload and Processing

- Upload crop images through the web interface.
- Validate and process image input.
- Resize images to the model's required input dimensions.
- Prepare images for inference.

### 2. Deep Learning-Based Detection

AgroVision uses trained MobileNetV2 models for crop-specific classification.

The user selects the crop type, and the backend loads the corresponding disease or condition model.

Supported crops:

| Crop | Detection Classes |
|---|---:|
| Tomato | 8 |
| Potato | 3 |
| Maize | 5 |

### 3. Crop Health Information

After prediction, the system displays:

- Predicted crop condition
- Model confidence score
- Condition description
- Common symptoms
- General recommendations
- Result status and disclaimer

### 4. GIS Map

The project includes a GIS map built using Leaflet and OpenStreetMap.

The map provides a geographical visualization interface for crop-health records and severity categories.

**Current implementation:** Map markers are configured for demonstration and are not automatically linked to the GPS location of an uploaded image.

### 5. Assessment History

The frontend includes a previous-assessments section to review available assessment records.

The records are maintained in the frontend's current state and are not stored in a persistent database.

### 6. Crop Health Analytics

The dashboard presents crop-health summaries and supported crop coverage.

Analytics counts are calculated from the assessment records currently available in the frontend. Persistent storage and cross-session analytics can be added in a future version.

---

## Technologies Used

| Component | Technology |
|---|---|
| Programming Language | Python, TypeScript, JavaScript |
| Deep Learning | TensorFlow, Keras |
| Model Architecture | MobileNetV2 |
| Image Processing | Pillow, OpenCV |
| Backend | FastAPI |
| Frontend | Next.js, React |
| Styling | Tailwind CSS |
| GIS | Leaflet, OpenStreetMap |
| Model Format | Keras `.keras` |
| Development Environment | VS Code, Google Colab |
| Version Control | Git, GitHub |

---

## Model Performance

The following test accuracies were obtained during model evaluation:

| Crop | Model | Number of Classes | Test Accuracy |
|---|---|---:|---:|
| Tomato | MobileNetV2 | 8 | 91.99% |
| Potato | MobileNetV2 | 3 | 93.83% |
| Maize | MobileNetV2 | 5 | 71.32% |

These values represent the performance of the models on their respective test datasets. Actual predictions may vary depending on image quality, lighting, background, and similarity to the training images.

The crop identifier model was evaluated separately on the supported crop categories. The current application uses manual crop selection to avoid relying on automatic crop identification for every uploaded image.

---

## Project Structure

```text
AgroVision/
│
├── agrovision-backend/
│   ├── main.py
│   ├── disease_information.py
│   ├── models/
│   │   ├── crop_identifier_mobilenetv2.keras
│   │   ├── tomato_mobilenetv2_best.keras
│   │   ├── potato_mobilenetv2_best.keras
│   │   └── maize_mobilenetv2_best.keras
│   ├── test_models.py
│   ├── test_crop_identifier.py
│   └── test_image_validation.py
│
├── agrovision-frontend/
│   ├── app/
│   │   ├── components/
│   │   │   ├── CropHealthMap.tsx
│   │   │   └── LeafletMap.tsx
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── package.json
│   └── package-lock.json
│
├── notebooks/
│   └── AgroVision_Model_Training.ipynb
│
├── docs/
│   ├── VijayReport.pdf
│   ├── AmoghReport.pdf
│   ├── BryanReport.pdf
│   └── FinalVivaPPT.pptx
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.10 or compatible version supported by the installed TensorFlow environment
- Node.js and npm
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/vijay-85/computer-vision-pest-disease-detection.git
```

Navigate to the project folder:

```bash
cd computer-vision-pest-disease-detection
```

### 2. Set Up the Backend

Open a terminal and navigate to the backend:

```powershell
cd agrovision-backend
```

Create a virtual environment:

```powershell
python -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required dependencies:

```powershell
pip install fastapi uvicorn python-multipart tensorflow pillow opencv-python numpy
```

Start the backend server:

```powershell
python -m uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Set Up the Frontend

Open a second terminal and navigate to the frontend:

```powershell
cd agrovision-frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Open the application:

```text
http://localhost:3000
```

Ensure the backend is running before submitting an image for prediction.

---

## Dataset and Model Training

The crop-specific models were trained using crop disease and pest image datasets.

Datasets used include:

- Tomato Disease and Pest Dataset
- Potato Dataset
- Maize Pest and Disease Dataset

Model training and evaluation were performed using Google Colab and TensorFlow.

The training notebook is available in:

```text
notebooks/AgroVision_Model_Training.ipynb
```

The trained model files are stored in:

```text
agrovision-backend/models/
```

---

## Limitations

- The system supports only Tomato, Potato, and Maize.
- Predictions depend on the quality and characteristics of the uploaded image.
- The model confidence score is a classifier output and should not be interpreted as a guaranteed probability of correctness.
- Unknown-crop detection is not a fully validated capability.
- GIS markers are not automatically generated from image GPS metadata.
- Assessment history and analytics do not currently use persistent database storage.
- The system provides preliminary decision support and is not a replacement for expert agricultural diagnosis.

---

## Sustainable Development Goal

### SDG 2 – Zero Hunger

AgroVision supports the objective of sustainable agriculture by exploring the use of artificial intelligence for early identification of crop-health problems and improved agricultural decision-making.

---

## Team

| Name | Roll Number |
|---|---|
| Amogh Kumar | 20231COM0042 |
| Bryan S Antony | 20231COM0067 |
| Vijay Kumar | 20231COM0097 |

### Project Supervisor

**Mr. Piyush Kesari**  
Assistant Professor  
School of Computer Science and Engineering  
Presidency University

---

## Project Timeline

| Week | Activity |
|---|---|
| Week 1 | Analysis and Planning |
| Week 2 | Crop Image and Dataset Collection |
| Week 3 | GIS Field Mapping Setup |
| Week 4 | Computer Vision Model Architectural Design |
| Week 5 | Model Training |
| Week 6 | GIS Model Integration |
| Week 7 | Analytics Dashboard Integration |
| Week 8 | System Integration |
| Week 9 | Testing and Validation |
| Week 10 | Documentation and Final Report |

---

## Keywords

Computer Vision, Artificial Intelligence, Deep Learning, MobileNetV2, Pest Detection, Plant Disease Detection, GIS, Data Analytics, Precision Agriculture, TensorFlow, FastAPI, Next.js, Sustainable Agriculture.