# 🖼️ AI Image Analytics Dashboard

A modern, high-fidelity web application built with **FastAPI** and **Pillow** that ingests any image, analyzes its composition, contrast, brightness, and color palette, and simulates high-confidence AI object bounding box overlays.

## Features

- **Ingestion Engine**: Drag & drop or browse local files with instant canvas preview.
- **Dynamic Bounding Boxes**: Automatically computes and scales bounding boxes on a dynamic `<canvas>` overlay when resizing.
- **Color Palette Extraction**: Extracts the top 5 dominant colors and provides one-click copy-to-clipboard functionality.
- **Aesthetic Metric Calculations**: Evaluates contrast, brightness levels, and visual composition.
- **Premium Dark UI**: Gorgeous modern dark glassmorphic styling using vanilla CSS, smooth micro-animations, and glow backdrops.

## Tech Stack

- **Backend**: FastAPI, Uvicorn, Pillow (PIL)
- **Frontend**: HTML5, Vanilla CSS, Vanilla JavaScript, FontAwesome

## Installation & Running

1. **Navigate to project folder**:
   ```bash
   cd ai-image-analytics-dashboard
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the server**:
   ```bash
   python app/main.py
   ```

4. Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.
