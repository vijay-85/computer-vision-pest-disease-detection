"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Leaf } from "lucide-react";
import CropHealthMap from "./components/CropHealthMap";

type Crop = "tomato" | "potato" | "maize";

type DetectionResult = {
  crop?: string;
  condition: string;
  confidence: number;
  crop_confidence?: number;
  status: string;
  message?: string;
  description?: string;
  symptoms?: string[];
  recommendations?: string[];
  severity?: "Healthy" | "Low" | "Moderate" | "High";
};

const cropDetectionClasses: Record<Crop, string[]> = {
  tomato: [
    "Bacterial Spot",
    "Early Blight",
    "Leaf Mold",
    "Late Blight",
    "Healthy",
    "Spider Mites",
    "Tuta Absoluta",
    "White Flies",
  ],

  potato: [
    "Healthy",
    "Early Blight",
    "Late Blight",
  ],

  maize: [
    "Fall Army Worm",
    "Zinc Deficiency",
    "Healthy",
    "Multiple",
    "Herbicide Burn",
  ],
};

const isSupportedCrop = (value: string): value is Crop =>
  value === "tomato" || value === "potato" || value === "maize";

const classMeanings: Record<string, string> = {
  "Bacterial Spot": "Bacterial disease associated with dark lesions on leaves, stems, or fruit.",
  "Early Blight": "Fungal disease often associated with brown, ring-shaped leaf spots.",
  "Healthy": "The model assigns the image to its healthy class; this is not a guarantee of absence of disease.",
  "Late Blight": "A serious crop disease that may cause dark, water-soaked leaf lesions and rapid damage.",
  "Leaf Mold": "Fungal leaf condition often associated with humid conditions and leaf discoloration.",
  "Spider Mites": "Tiny sap-feeding pests that may cause pale stippling, bronzing, or fine webbing.",
  "Tuta Absoluta": "A tomato pest whose larvae can create mines or tunnels in leaves and damage fruit.",
  "White Flies": "Sap-feeding insects commonly found on leaf undersides; may cause yellowing and honeydew.",
  "Fall Army Worm": "An insect pest that feeds on maize leaves and may damage the whorl.",
  "Herbicide Burn": "Leaf injury category associated with herbicide exposure or application conditions.",
  "Multiple": "The dataset category for images showing multiple types of damage or condition.",
  "Zinc Deficiency": "A nutrient-related condition that may cause pale bands or reduced growth in maize.",
};

const historyRecords = [
  {
    crop: "Tomato",
    initial: "T",
    condition: "Early Blight",
    time: "Today",
    confidence: 96.8,
    description: "Early Blight can cause brown, ring-shaped lesions, particularly on older tomato leaves.",
    symptoms: ["Brown circular spots", "Yellowing around lesions", "Drying of older leaves"],
    recommendations: ["Remove severely affected leaves", "Avoid prolonged leaf wetness", "Monitor nearby plants"],
    severity: "Moderate",
    severityClass: "bg-yellow-100 text-yellow-700",
    iconClass: "bg-green-100 text-green-700",
    dotClass: "bg-amber-500",
  },
  {
    crop: "Potato",
    initial: "P",
    condition: "Late Blight",
    time: "Yesterday",
    confidence: 95.7,
    description: "Late Blight may produce dark or water-soaked lesions and can spread rapidly in favorable conditions.",
    symptoms: ["Dark leaf patches", "Water-soaked areas", "Rapid foliage damage"],
    recommendations: ["Inspect nearby plants", "Reduce prolonged leaf wetness", "Seek local agricultural guidance"],
    severity: "High",
    severityClass: "bg-red-100 text-red-700",
    iconClass: "bg-red-50 text-red-700",
    dotClass: "bg-red-500",
  },
  {
    crop: "Maize",
    initial: "M",
    condition: "Healthy",
    time: "2 days ago",
    confidence: 97.1,
    description: "The model assigned this maize record to the healthy class.",
    symptoms: ["No target condition was identified by the classifier"],
    recommendations: ["Continue routine monitoring", "Maintain balanced irrigation and nutrition"],
    severity: "Healthy",
    severityClass: "bg-green-100 text-green-700",
    iconClass: "bg-emerald-100 text-emerald-700",
    dotClass: "bg-green-500",
  },
  {
    crop: "Maize",
    initial: "M",
    condition: "Zinc Deficiency",
    time: "4 days ago",
    confidence: 94.2,
    description: "Zinc deficiency may affect maize leaf color and growth.",
    symptoms: ["Pale leaf bands", "Reduced growth", "Discoloration of young leaves"],
    recommendations: ["Consider soil testing", "Review nutrient management", "Consult local agricultural guidance"],
    severity: "Moderate",
    severityClass: "bg-yellow-100 text-yellow-700",
    iconClass: "bg-amber-100 text-amber-700",
    dotClass: "bg-amber-500",
  },
  {
    crop: "Tomato",
    initial: "T",
    condition: "Healthy",
    time: "5 days ago",
    confidence: 96.4,
    description: "The model assigned this tomato record to the healthy class.",
    symptoms: ["No target disease symptoms identified by the classifier"],
    recommendations: ["Continue regular inspection", "Maintain appropriate crop care"],
    severity: "Healthy",
    severityClass: "bg-green-100 text-green-700",
    iconClass: "bg-green-100 text-green-700",
    dotClass: "bg-green-500",
  },
];

export default function Home() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const imageUrlRef = useRef<string | null>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [selectedClassCrop, setSelectedClassCrop] = useState<Crop | null>(null);
  const [imageError, setImageError] = useState("");
  const [detectionResult, setDetectionResult] =
    useState<DetectionResult | null>(null);

  useEffect(() => {
    if (hasAnalyzed) {
      resultRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [hasAnalyzed]);

  useEffect(() => {
    return () => {
      if (imageUrlRef.current) {
        URL.revokeObjectURL(imageUrlRef.current);
        imageUrlRef.current = null;
      }
    };
  }, []);

  const selectedCropLabel = selectedCrop
    ? selectedCrop.charAt(0).toUpperCase() + selectedCrop.slice(1)
    : "Crop";

  const handleCropChange = (crop: string) => {
  setSelectedCrop(crop);
  setHasAnalyzed(false);
  setDetectionResult(null);
};
    const handleImageSelection = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setImageError("");

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      setImageError("Please upload a JPG, JPEG, or PNG image.");
      event.target.value = "";
      return;
    }

    const maxFileSize = 10 * 1024 * 1024;

    if (file.size > maxFileSize) {
      setImageError("Please choose an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
    }

    const imageUrl = URL.createObjectURL(file);

    imageUrlRef.current = imageUrl;

    setSelectedImage(imageUrl);
    setSelectedImageFile(file);
    setSelectedCrop("");
    setHasAnalyzed(false);
    setIsAnalyzing(false);
    setDetectionResult(null);
  };

  const handleClearPhoto = () => {
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = null;
    }

    setSelectedImage(null);
    setSelectedCrop("");
    setHasAnalyzed(false);
    setIsAnalyzing(false);
    setDetectionResult(null);
    setImageError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

const handleAnalyze = async () => {
  if (!selectedImage || !selectedCrop) {
    return;
  }

  setImageError("");
  setHasAnalyzed(false);
  setDetectionResult(null);
  setIsAnalyzing(true);

  try {
    const formData = new FormData();

    formData.append("crop", selectedCrop.toLowerCase());
    if (!selectedImageFile) throw new Error("Please select an image file again.");
    formData.append("image", selectedImageFile);

    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);

      throw new Error(
        errorData?.detail || "Prediction failed. Please try again."
      );
    }

    const result = await response.json();

    const normalized: DetectionResult = {
      crop: result.crop ?? selectedCropLabel,
      condition: result.condition ?? "Unknown",
      confidence: Number(result.confidence ?? 0),
      crop_confidence: result.crop_confidence == null ? undefined : Number(result.crop_confidence),
      status: result.status ?? "unknown",
      message: result.message ?? "Analysis finished.",
      description: result.description ?? "Condition details are not available for this response.",
      symptoms: Array.isArray(result.symptoms) ? result.symptoms : [],
      recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
    };
    setDetectionResult(normalized);
    if (normalized.crop) {
      const returnedCrop = normalized.crop.toLowerCase();
      setSelectedCrop(isSupportedCrop(returnedCrop) ? returnedCrop : "unknown");
    }
    setHasAnalyzed(true);
  } catch (error) {
    console.error("Prediction error:", error);

    setImageError(
      error instanceof Error
        ? error.message
        : "Unable to connect to the prediction server."
    );
  } finally {
    setIsAnalyzing(false);
  }
};
  return (
    <main className="min-h-screen bg-[#f4f8f1]">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 border-b border-green-900/10 bg-white/95 px-6 py-4 backdrop-blur md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100">
              <Leaf className="h-6 w-6 text-green-700" />
            </div>

            <h1 className="text-xl font-bold tracking-tight text-green-950 md:text-2xl">
              AgroVision
            </h1>
          </div>

          {/* Navigation Links */}
          <div className="hidden items-center gap-1 md:flex">
            <button
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
              className="rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-800 transition hover:bg-green-100"
            >
              Dashboard
            </button>

            <button
              onClick={() => {
                document.getElementById("detection")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="rounded-full px-4 py-2 text-sm font-medium text-green-700 transition hover:bg-green-50"
            >
              Detection
            </button>

            <button
              onClick={() => {
                document.getElementById("history")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="rounded-full px-4 py-2 text-sm font-medium text-green-700 transition hover:bg-green-50"
            >
              History
            </button>

            <button
              onClick={() => {
                document.getElementById("gis-map")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="rounded-full px-4 py-2 text-sm font-medium text-green-700 transition hover:bg-green-50"
            >
              GIS Map
            </button>
          </div>
        </div>
      </nav>

      {/* Hero / Upload Section */}
      <section
        id="detection"
        className="agrovision-fade-up relative overflow-hidden px-6 pb-24 pt-20"
      >
        {/* Decorative background shapes */}
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-green-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -right-32 top-40 h-80 w-80 rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          {/* Introduction Badge */}
          <div className="mx-auto inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-medium text-green-700 shadow-sm ring-1 ring-green-100">
            AI-powered crop health screening
          </div>

          {/* Main Heading */}
          <h2 className="mt-7 text-5xl font-bold tracking-tight text-green-950 md:text-6xl">
            Check Your Crop Health
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-green-800/80">
            Upload a clear photo of your crop and AgroVision will help identify
            possible pests and diseases.
          </p>

          {/* Upload Card */}
          <div className="mx-auto mt-12 w-full max-w-2xl rounded-[2rem] border border-green-200/80 bg-white p-3 shadow-xl shadow-green-900/5">
            <div className="rounded-[1.5rem] border-2 border-dashed border-green-300 bg-[#f7faf4] px-6 py-12 transition duration-300 hover:border-green-400 hover:bg-green-50/40">
              {/* Image Preview / Camera */}
              {selectedImage ? (
                <div className="relative">
                  <img
                    src={selectedImage}
                    alt="Selected crop"
                    className="mx-auto h-64 w-full rounded-2xl object-cover"
                  />

                  <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-green-800 shadow-sm backdrop-blur">
                    Photo Ready
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                  <Camera className="h-9 w-9 text-green-700" />
                </div>
              )}

              {/* Upload Heading */}
              <h3 className="mt-6 text-2xl font-semibold text-green-950">
                {selectedImage
                  ? "Crop photo selected"
                  : "Upload a crop photo"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                {selectedImage
                  ? "Make sure the affected leaf or plant is clearly visible."
                  : "Upload a clear photo of the affected leaf or plant for analysis."}
              </p>

              {/* Crop Selection */}
              <div className="mx-auto mt-6 max-w-md text-left">
                <label className="mb-2 block text-sm font-medium text-green-950">
                  Select Crop
                </label>

                <select
                  value={selectedCrop}
                  onChange={(event) =>
                    handleCropChange(event.target.value)
                  }
                  className="w-full rounded-xl border border-green-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                >
                  <option value="" disabled>
                    Choose your crop
                  </option>

                  <option value="tomato">Tomato</option>
                  <option value="potato">Potato</option>
                  <option value="maize">Maize</option>
                  <option value="unknown">Unknown / Other Crop</option>
                </select>

                {selectedCrop && (
                  <p className="mt-2 text-xs text-green-700">
                    Supported detection categories:{" "}
                    {isSupportedCrop(selectedCrop) ? cropDetectionClasses[selectedCrop].length : "Not applicable"}
                  </p>
                )}
              </div>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={handleImageSelection}
              />

              {/* Error */}
              {imageError && (
                <div className="mx-auto mt-5 max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {imageError}
                </div>
              )}

              {/* Buttons */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full bg-green-700 px-7 py-3 font-medium text-white shadow-sm transition hover:bg-green-800 hover:shadow-md"
                >
                  {selectedImage
                    ? "Choose Another Photo"
                    : "Choose Photo"}
                </button>

                {selectedImage && (
                  <button
                    onClick={handleClearPhoto}
                    className="rounded-full border border-green-200 bg-white px-7 py-3 font-medium text-green-800 shadow-sm transition hover:bg-green-50"
                  >
                    Clear Photo
                  </button>
                )}

                {selectedImage && (
                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !selectedCrop}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-green-950 px-7 py-3 font-medium text-white shadow-sm transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isAnalyzing && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    )}

                    {isAnalyzing
                      ? "Analyzing crop..."
                      : "Analyze Crop"}
                  </button>
                )}
              </div>

              {!selectedCrop && selectedImage && !isAnalyzing && (
                <p className="mt-4 text-xs font-medium text-amber-600">
                  Please select a crop before starting analysis.
                </p>
              )}

              <p className="mt-5 text-xs text-gray-400">
                Supported image formats: JPG, JPEG, PNG • Maximum size: 10 MB
              </p>
            </div>
          </div>

          {/* Supported Detection Categories */}
          {isSupportedCrop(selectedCrop) && (
            <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-green-100 bg-white p-6 text-left shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold text-green-950">
                    Supported {selectedCropLabel} Categories
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    These are the confirmed classes supported by the project
                    model.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  {cropDetectionClasses[selectedCrop].length} classes
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {cropDetectionClasses[selectedCrop].map(
                  (category) => (
                    <span
                      key={category}
                      className="rounded-full border border-green-100 bg-[#f7faf4] px-3 py-1.5 text-xs font-medium text-green-800"
                    >
                      {category}
                    </span>
                  ),
                )}
              </div>
            </div>
          )}
        </div>

        {/* Crop Health Result */}
        {hasAnalyzed && detectionResult && (
          <section
            ref={resultRef}
            className="mx-auto mb-16 mt-16 w-full max-w-5xl px-0"
          >
            <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-green-900/5">
              {/* Result Header */}
              <div className="border-b border-green-100 px-8 py-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-green-950">
                      {selectedCropLabel} — Crop Health Result
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Crop condition assessment and model output
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-xs text-white">
                      ✓
                    </span>
                    Analysis Complete
                  </span>
                </div>
              </div>

              {/* Result Content */}
              <div className="grid gap-8 p-8 md:grid-cols-[220px_1fr]">
                {/* Crop Image */}
                <div>
                  {selectedImage ? (
                    <img src={selectedImage} alt="Analyzed crop" className="h-52 w-full rounded-2xl object-cover" />
                  ) : (
                    <div className="flex h-52 w-full flex-col items-center justify-center rounded-2xl bg-green-50 text-green-800"><Leaf className="h-10 w-10" /><span className="mt-2 text-sm">Previous assessment</span></div>
                  )}

                  <p className="mt-3 text-center text-xs text-gray-400">
                    Analyzed crop image
                  </p>
                </div>

                {/* Analysis Details */}
                <div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-green-50 p-5">
                      <p className="text-sm font-medium text-gray-500">Detected Condition</p>
                      <p className="mt-2 text-xl font-semibold text-green-950">{detectionResult.condition}</p>
                      <p className="mt-1 text-xs text-gray-500">Crop: {detectionResult.crop ?? selectedCropLabel}</p>
                    </div>
                    <div className="rounded-2xl bg-green-50 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-gray-500">Disease Model Confidence</p>
                        <p className="text-xl font-bold text-green-800">{Number.isFinite(detectionResult.confidence) ? `${detectionResult.confidence.toFixed(2)}%` : "Not available"}</p>
                      </div>
                      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-green-200">
                        <div className="h-full rounded-full bg-green-600" style={{ width: `${Math.max(0, Math.min(100, detectionResult.confidence || 0))}%` }} />
                      </div>
                    </div>
                    <div className="rounded-2xl bg-blue-50 p-5 sm:col-span-2">
                      <p className="text-sm font-medium text-gray-500">Crop Identification Confidence</p>
                      <p className="mt-2 text-xl font-semibold text-blue-800">{detectionResult.crop_confidence == null ? "Not available" : `${detectionResult.crop_confidence.toFixed(2)}%`}</p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-5">
                    <div className="flex items-start gap-3">
                      <Leaf className="mt-1 h-5 w-5 shrink-0 text-green-700" />
                      <div>
                        <p className="font-semibold text-green-950">Prediction Summary</p>
                        <p className="mt-2 text-sm leading-6 text-gray-600">{detectionResult.message || detectionResult.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-semibold text-green-950">About the Condition</h3>
                    <p className="mt-2 text-sm leading-6 text-gray-600">{detectionResult.description || "Detailed description is unavailable."}</p>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-semibold text-green-950">Common Symptoms</h3>
                    {detectionResult.symptoms?.length ? (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-gray-600">
                        {detectionResult.symptoms.map((symptom, i) => <li key={`${symptom}-${i}`}>{symptom}</li>)}
                      </ul>
                    ) : <p className="mt-2 text-sm text-gray-600">No symptom details were returned.</p>}
                  </div>

                  <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-5">
                    <h3 className="font-semibold text-green-950">Recommendations</h3>
                    {detectionResult.recommendations?.length ? (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-gray-600">
                        {detectionResult.recommendations.map((item, i) => <li key={`${item}-${i}`}>{item}</li>)}
                      </ul>
                    ) : <p className="mt-2 text-sm text-gray-600">Follow general crop monitoring and seek local expert advice.</p>}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </section>

      {/* Previous Checks */}
      <section
        id="history"
        className="agrovision-fade-up mx-auto mb-16 w-full max-w-5xl px-6"
      >
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-green-900/5">
          {/* History Header */}
          <div className="flex flex-col gap-4 border-b border-green-100 px-8 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-green-950">
                Previous Checks
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Select a previous assessment to view its details
              </p>
            </div>

            <button
              onClick={() => setShowAllHistory((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-5 py-2 text-sm font-medium text-green-800 transition hover:bg-green-100"
            >
              {showAllHistory ? "Show Less" : "View All"}

              <span className="text-base leading-none">
                {showAllHistory ? "↑" : "↓"}
              </span>
            </button>
          </div>

          {/* History Records */}
          <div className="space-y-3 p-8">
            {historyRecords
              .slice(0, showAllHistory ? historyRecords.length : 3)
              .map((record) => (
                <button
                  type="button"
                  key={`${record.crop}-${record.condition}-${record.time}`}
                  onClick={() => {
                    setSelectedCrop(record.crop.toLowerCase() as Crop);
                    setDetectionResult({ crop: record.crop, condition: record.condition, confidence: record.confidence, status: "history", message: `${record.crop} assessment from ${record.time}.`, description: record.description, symptoms: record.symptoms, recommendations: record.recommendations });
                    setHasAnalyzed(true);
                    setSelectedImage(null);
                    setImageError("");
                  }}
                  className="group flex w-full flex-col gap-4 rounded-2xl border border-green-100 bg-[#f7faf4] p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${record.iconClass}`}
                    >
                      {record.initial}
                    </div>

                    <div>
                      <p className="font-semibold text-green-950">
                        {record.crop}
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${record.dotClass}`}
                        />

                        <p className="text-sm text-gray-500">
                          {record.condition} · {record.time}
                        </p>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-1.5 text-sm font-medium ${record.severityClass}`}
                  >
                    {record.severity}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* GIS Map */}
      <section
        id="gis-map"
        className="mx-auto mb-16 w-full max-w-5xl px-6"
      >
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-green-900/5">
          {/* Map Header */}
          <div className="flex flex-col gap-4 border-b border-green-100 px-8 py-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-green-950">
                Crop Health Map
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Geographic view of crop-health observations
              </p>
            </div>

            <div className="rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800">3 Mapped Records</div>
          </div>

          {/* Map Area */}
          <div className="p-6">
            <div className="relative h-80 overflow-hidden rounded-2xl border border-green-200">
              <CropHealthMap />
            </div>

            {/* Map Legend */}
            <div className="mt-5 flex flex-wrap gap-5">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="h-3 w-3 rounded-full bg-red-600" />
                High Severity
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="h-3 w-3 rounded-full bg-yellow-500" />
                Moderate
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="h-3 w-3 rounded-full bg-green-600" />
                Healthy
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Analytics */}
            {/* Analytics */}
            <section className="mx-auto mb-16 w-full max-w-5xl px-6">
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-green-900/5">
          {/* Analytics Header */}
          <div className="border-b border-green-100 px-8 py-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-green-950">
                  Crop Health Analytics
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Overview of available crop health assessments
                </p>
              </div>


            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid gap-4 p-8 sm:grid-cols-3">
            {/* Total Checks */}
            <div className="rounded-2xl border border-green-100 bg-green-50 p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-sm font-medium text-gray-500">
                Total Checks
              </p>

              <p className="mt-2 text-3xl font-bold text-green-950">
                {historyRecords.length}
              </p>

              <p className="mt-2 text-xs text-green-700">
                Assessment records
              </p>
            </div>

            {/* Healthy */}
            <div className="rounded-2xl border border-green-100 bg-emerald-50 p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-sm font-medium text-gray-500">
                Healthy
              </p>

              <p className="mt-2 text-3xl font-bold text-green-950">
                {historyRecords.filter((r) => r.condition === "Healthy").length}
              </p>

              <p className="mt-2 text-xs text-green-700">
                Healthy classifications
              </p>
            </div>

            {/* Problems */}
            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-sm font-medium text-gray-500">
                Problems Detected
              </p>

              <p className="mt-2 text-3xl font-bold text-green-950">
                {historyRecords.filter((r) => r.condition !== "Healthy").length}
              </p>

              <p className="mt-2 text-xs text-amber-700">
                Conditions identified
              </p>
            </div>
          </div>

          {/* Severity Overview */}
          <div className="px-8">
            <div className="rounded-2xl border border-green-100 bg-[#f7faf4] p-6">
              <h3 className="font-semibold text-green-950">
                Severity Overview
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Distribution of available assessment records
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {/* High */}
                <div className="rounded-xl bg-white p-4 ring-1 ring-red-100">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                      High
                    </span>

                    <span className="text-lg font-bold text-red-700">
                      {historyRecords.filter((r) => r.severity === "High").length}
                    </span>
                  </div>
                </div>

                {/* Moderate */}
                <div className="rounded-xl bg-white p-4 ring-1 ring-amber-100">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      Moderate
                    </span>

                    <span className="text-lg font-bold text-amber-700">
                      {historyRecords.filter((r) => r.severity === "Moderate").length}
                    </span>
                  </div>
                </div>

                {/* Healthy */}
                <div className="rounded-xl bg-white p-4 ring-1 ring-green-100">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
                      Healthy
                    </span>

                    <span className="text-lg font-bold text-green-700">
                      {historyRecords.filter((r) => r.severity === "Healthy").length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Crop Coverage */}
          <div className="p-8">
            <div className="rounded-2xl border border-green-100 bg-white p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold text-green-950">
                    Supported Crop Coverage
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Crops currently supported by the project model
                  </p>
                </div>

                <span className="text-sm font-semibold text-green-700">
                  3 Crops
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {/* Tomato */}
                <button type="button" onClick={() => setSelectedClassCrop("tomato")} className="rounded-xl bg-green-50 p-4 text-left transition hover:bg-green-100 hover:ring-1 hover:ring-green-300">
                  <p className="font-semibold text-green-950">Tomato</p>
                  <p className="mt-1 text-xs text-gray-500">8 detection classes · View details</p>
                </button>

                {/* Potato */}
                <button type="button" onClick={() => setSelectedClassCrop("potato")} className="rounded-xl bg-green-50 p-4 text-left transition hover:bg-green-100 hover:ring-1 hover:ring-green-300">
                  <p className="font-semibold text-green-950">Potato</p>
                  <p className="mt-1 text-xs text-gray-500">3 detection classes · View details</p>
                </button>

                {/* Maize */}
                <button type="button" onClick={() => setSelectedClassCrop("maize")} className="rounded-xl bg-green-50 p-4 text-left transition hover:bg-green-100 hover:ring-1 hover:ring-green-300">
                  <p className="font-semibold text-green-950">Maize</p>
                  <p className="mt-1 text-xs text-gray-500">5 detection classes · View details</p>
                </button>
              </div>
            </div>
          </div>

          <div className="px-8 pb-8">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-xs leading-5 text-blue-800"><strong>Dashboard:</strong> Counts are calculated from the assessment records currently available in this frontend. Persistent storage and cross-session analytics can be added in a future version.</p>
            </div>
          </div>
        </div>
      </section>

      {selectedClassCrop && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="class-details-title" onClick={() => setSelectedClassCrop(null)}>
          <div className="max-h-[80vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-4">
              <h2 id="class-details-title" className="text-xl font-bold text-green-950">{selectedClassCrop.charAt(0).toUpperCase() + selectedClassCrop.slice(1)} Detection Classes</h2>
              <button type="button" onClick={() => setSelectedClassCrop(null)} className="rounded-full bg-green-50 px-3 py-1 text-green-800">Close</button>
            </div>
            <div className="mt-4 space-y-3">
              {cropDetectionClasses[selectedClassCrop].map((name) => (
                <div key={name} className="rounded-xl border border-green-100 bg-[#f7faf4] p-4">
                  <p className="font-semibold text-green-950">{name}</p>
                  <p className="mt-1 text-sm leading-5 text-gray-600">{classMeanings[name] ?? "Class included in the model's training labels."}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}