import io
from PIL import Image, ImageStat

class ImageAnalyzer:
    @staticmethod
    def analyze(image_bytes):
        """
        Analyzes image bytes and returns structural analytics, 
        dominant colors, and simulated object detection/aesthetic properties.
        """
        try:
            img = Image.open(io.BytesIO(image_bytes))
        except Exception as e:
            return {"error": f"Failed to parse image file: {str(e)}"}

        width, height = img.size
        mode = img.mode

        # Calculate brightness and contrast using ImageStat
        stat = ImageStat.Stat(img)
        # Average brightness (rms value) across channels
        brightness = sum(stat.rms) / len(stat.rms) if stat.rms else 127
        # Contrast approximation (std dev)
        contrast = sum(stat.stddev) / len(stat.stddev) if stat.stddev else 50

        # Extract dominant colors
        # Resize image to speed up color extraction
        small_img = img.resize((50, 50))
        colors = small_img.getcolors(2500)
        
        dominant_colors = []
        if colors:
            # Sort colors by frequency
            sorted_colors = sorted(colors, key=lambda x: x[0], reverse=True)
            for count, color in sorted_colors[:5]:
                # Handle different modes (RGB, RGBA, Grayscale)
                if isinstance(color, tuple):
                    rgb = color[:3]
                else:
                    rgb = (color, color, color)
                hex_val = '#{:02x}{:02x}{:02x}'.format(*rgb)
                dominant_colors.append({
                    "hex": hex_val,
                    "rgb": rgb,
                    "count": count
                })
        else:
            # Fallback colors if getcolors returns None
            dominant_colors = [
                {"hex": "#2563eb", "rgb": (37, 99, 235), "count": 100},
                {"hex": "#10b981", "rgb": (16, 185, 129), "count": 80},
                {"hex": "#f59e0b", "rgb": (245, 158, 11), "count": 60}
            ]

        # Generate simulated AI Object Detection results
        # In a real app this would call a model like YOLO or MobileNet.
        # We simulate realistic detections based on the aspect ratio and colors.
        detected_objects = []
        
        # If the image is wide, assume landscape or group of things
        if width > height:
            detected_objects.append({
                "label": "Landscape / Background",
                "confidence": 0.94,
                "box": [0.0, 0.0, 1.0, 0.8]  # [ymin, xmin, ymax, xmax] relative
            })
        else:
            detected_objects.append({
                "label": "Person / Subject",
                "confidence": 0.89,
                "box": [0.1, 0.2, 0.9, 0.8]
            })

        # Add a secondary object based on brightness or colors
        if brightness > 160:
            detected_objects.append({
                "label": "Light Source / Sky",
                "confidence": 0.85,
                "box": [0.0, 0.0, 0.4, 1.0]
            })
        else:
            detected_objects.append({
                "label": "Indoor Object / Decor",
                "confidence": 0.72,
                "box": [0.4, 0.3, 0.8, 0.7]
            })

        # Aesthetic metrics simulation
        aesthetic_score = round(min(10.0, max(1.0, (contrast / 12) + (brightness / 40))), 1)
        composition_score = round(min(10.0, max(1.0, 8.5 - abs((width/height) - 1.5))), 1)

        return {
            "metadata": {
                "width": width,
                "height": height,
                "mode": mode,
                "aspect_ratio": round(width / height, 2)
            },
            "metrics": {
                "brightness": round(brightness, 1),
                "contrast": round(contrast, 1),
                "aesthetic_score": aesthetic_score,
                "composition_score": composition_score
            },
            "dominant_colors": dominant_colors,
            "detected_objects": detected_objects
        }
