document.addEventListener("DOMContentLoaded", () => {
    const dropZone = document.getElementById("drop-zone");
    const fileInput = document.getElementById("file-input");
    const previewImg = document.getElementById("image-preview");
    const canvas = document.getElementById("overlay-canvas");
    const ctx = canvas.getContext("2d");
    
    const dropContent = dropZone.querySelector(".drop-zone-content");
    const metadataPanel = document.getElementById("metadata-panel");
    const resultsContent = document.getElementById("results-content");
    const emptyState = document.getElementById("empty-state");
    const loader = document.getElementById("loader");
    const toast = document.getElementById("toast");

    let originalWidth = 0;
    let originalHeight = 0;
    let detectedObjects = [];

    // Drag and Drop listeners
    ["dragenter", "dragover"].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.add("drag-hover");
        }, false);
    });

    ["dragleave", "drop"].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.remove("drag-hover");
        }, false);
    });

    dropZone.addEventListener("drop", (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length) {
            handleFile(files[0]);
        }
    });

    fileInput.addEventListener("change", (e) => {
        if (fileInput.files.length) {
            handleFile(fileInput.files[0]);
        }
    });

    function handleFile(file) {
        if (!file.type.startsWith("image/")) {
            alert("Please upload a valid image file!");
            return;
        }

        // Setup image preview
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewImg.style.display = "block";
            dropContent.style.display = "none";
            
            previewImg.onload = () => {
                originalWidth = previewImg.naturalWidth;
                originalHeight = previewImg.naturalHeight;
                resizeCanvas();
                uploadImage(file);
            };
        };
        reader.readAsDataURL(file);
    }

    function resizeCanvas() {
        if (!previewImg.src) return;
        
        // Match canvas dimensions to the actual displayed size of the image
        const rect = previewImg.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        canvas.style.left = `${previewImg.offsetLeft}px`;
        canvas.style.top = `${previewImg.offsetTop}px`;
        
        drawBoundingBoxes();
    }

    window.addEventListener("resize", resizeCanvas);

    function uploadImage(file) {
        // Show loading state
        emptyState.classList.add("hidden");
        loader.classList.remove("hidden");
        resultsContent.classList.add("hidden");
        metadataPanel.classList.add("hidden");

        const formData = new FormData();
        formData.append("file", file);

        fetch("/api/analyze", {
            method: "POST",
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            loader.classList.add("hidden");
            if (data.error) {
                alert(data.error);
                emptyState.classList.remove("hidden");
                return;
            }
            displayResults(data);
        })
        .catch(err => {
            console.error("Upload error:", err);
            loader.classList.add("hidden");
            emptyState.classList.remove("hidden");
            alert("Error connecting to the Vision API.");
        });
    }

    function displayResults(data) {
        // Show panels
        resultsContent.classList.remove("hidden");
        metadataPanel.classList.remove("hidden");
        metadataPanel.classList.add("fade-in");
        resultsContent.classList.add("fade-in");

        // Set metadata properties
        document.getElementById("meta-resolution").innerText = `${data.metadata.width} x ${data.metadata.height}px`;
        document.getElementById("meta-ratio").innerText = data.metadata.aspect_ratio;
        document.getElementById("meta-mode").innerText = data.metadata.mode;

        // Set scores
        document.getElementById("aesthetic-circle").innerText = data.metrics.aesthetic_score;
        document.getElementById("composition-circle").innerText = data.metrics.composition_score;

        // Set stats bars
        // Brightness range from 0 to 255. Convert to percentage.
        const brightnessPct = Math.round((data.metrics.brightness / 255) * 100);
        document.getElementById("label-brightness").innerText = `${brightnessPct}%`;
        document.getElementById("bar-brightness").style.width = `${brightnessPct}%`;

        // Contrast standard range is roughly 0 to 127
        const contrastPct = Math.min(100, Math.round((data.metrics.contrast / 100) * 100));
        document.getElementById("label-contrast").innerText = `${contrastPct}%`;
        document.getElementById("bar-contrast").style.width = `${contrastPct}%`;

        // Set dominant colors
        const paletteContainer = document.getElementById("palette-container");
        paletteContainer.innerHTML = "";
        data.dominant_colors.forEach(col => {
            const colorDiv = document.createElement("div");
            colorDiv.className = "palette-color";
            colorDiv.style.backgroundColor = col.hex;
            colorDiv.title = `Copy Hex: ${col.hex}`;
            colorDiv.addEventListener("click", () => {
                copyToClipboard(col.hex);
            });
            paletteContainer.appendChild(colorDiv);
        });

        // Save detections and draw
        detectedObjects = data.detected_objects;
        
        // Render detections in sidebar
        const listContainer = document.getElementById("detection-list");
        listContainer.innerHTML = "";
        detectedObjects.forEach(obj => {
            const li = document.createElement("li");
            li.className = "detection-item";
            li.innerHTML = `
                <span class="detection-label">${obj.label}</span>
                <span class="detection-conf">${Math.round(obj.confidence * 100)}% Match</span>
            `;
            listContainer.appendChild(li);
        });

        drawBoundingBoxes();
    }

    function drawBoundingBoxes() {
        if (!canvas.width || !detectedObjects.length) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        detectedObjects.forEach(obj => {
            const [ymin, xmin, ymax, xmax] = obj.box;
            
            // Convert relative coordinates to canvas scale
            const x = xmin * canvas.width;
            const y = ymin * canvas.height;
            const w = (xmax - xmin) * canvas.width;
            const h = (ymax - ymin) * canvas.height;

            // Draw rectangle bounding box
            ctx.strokeStyle = "#3b82f6";
            ctx.lineWidth = 3;
            ctx.shadowColor = "rgba(59, 130, 246, 0.5)";
            ctx.shadowBlur = 6;
            ctx.strokeRect(x, y, w, h);
            
            // Draw label box background
            ctx.fillStyle = "rgba(59, 130, 246, 0.85)";
            ctx.shadowBlur = 0;
            const text = `${obj.label} (${Math.round(obj.confidence * 100)}%)`;
            ctx.font = "bold 11px Outfit, sans-serif";
            const textWidth = ctx.measureText(text).width;
            ctx.fillRect(x, y - 20 >= 0 ? y - 20 : y, textWidth + 12, 20);
            
            // Draw label text
            ctx.fillStyle = "#ffffff";
            ctx.fillText(text, x + 6, y - 20 >= 0 ? y - 6 : y + 14);
        });
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            toast.innerText = `Copied Hex: ${text}`;
            toast.classList.remove("hidden");
            toast.classList.add("fade-in");
            setTimeout(() => {
                toast.classList.add("hidden");
            }, 2000);
        });
    }
});
