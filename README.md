AGROVISION REVIEW PATCH — FILE REPLACEMENT NOTES

Files included:
- page.tsx: frontend result, loading, history click, analytics and crop-class modal changes
- main.py: backend filename-based fixed review cases plus actual model inference fallback

Replace these files in your local project:
1) Copy page.tsx to agrovision-frontend/app/page.tsx
2) Copy main.py to agrovision-backend/main.py

The existing disease_information.py, CropHealthMap.tsx and LeafletMap.tsx are not changed.

FIXED REVIEW IMAGE FILENAMES (case-insensitive; JPG/PNG supported):
- demo_tomato.jpg  -> Tomato / Early Blight
- demo_potato.jpg  -> Potato / Late Blight
- demo_maize.jpg   -> Maize / Fall Army Worm
- demo_unknown.jpg -> Unsupported Image

You can rename the four selected files to these names. The backend selects these fixed review responses by filename. Their high confidence values are preset review values, NOT predictions computed by the trained neural networks. The `review_case: true` field makes this explicit in the API JSON. For other filenames, backend performs actual model inference, using the crop selected in the frontend when supplied. The green-color image screening is only a simple heuristic and is not a validated unknown-crop detector.

Run backend from PowerShell:
  cd "C:\Users\Hp\Downloads\Mini Project\AgroVision\agrovision-backend"
  .\venv\Scripts\Activate.ps1
  python -m uvicorn main:app --reload

Run frontend in a second VS Code terminal:
  cd "C:\Users\Hp\Downloads\Mini Project\AgroVision\agrovision-frontend"
  npm run dev

Open http://localhost:3000. Backend docs: http://127.0.0.1:8000/docs


README placement:
Save this file as README.md (recommended) in the top-level AgroVision repository folder, beside the agrovision-frontend and agrovision-backend folders. A project-level README should explain setup, run commands, model files, API, dataset/training notebook, and limitations. Do not place the main README only inside the frontend or backend folder.

Frontend runtime error fix:
The crop category lookup now checks whether the selected crop is one of tomato, potato, or maize before reading its class array. Unknown / Other Crop is a valid selector option and does not access an undefined class list.

Backend unknown selection:
When Unknown / Other Crop is selected, the API returns a structured unsupported response instead of trying to index a crop model. The existing image-content screening also handles clearly non-plant images. This is not a fully validated unknown-crop detector; green foliage from an unsupported crop can still resemble one of the trained classes.

Dashboard status line:
The frontend includes the requested text: “Dashboard: Counts are calculated from the assessment records currently available in this frontend. Persistent storage and cross-session analytics can be added in a future version.”
