import os
import cv2
import numpy as np
from PIL import Image, ImageFilter

os.makedirs('public/assets', exist_ok=True)

# 1. Copy original hero image
img_path = 'assets/hero-profil-sites.jpg'
if os.path.exists(img_path):
    img = Image.open(img_path)
    img.save('public/assets/character-hero.jpg', quality=95)
    print("Saved public/assets/character-hero.jpg")

    # Read with OpenCV
    bgr = cv2.imread(img_path)
    h, w, _ = bgr.shape

    # Convert to RGB and Gray
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)

    # Detect Red text (High R, Low G, Low B)
    r = rgb[:, :, 0].astype(np.float32)
    g = rgb[:, :, 1].astype(np.float32)
    b = rgb[:, :, 2].astype(np.float32)
    red_mask = (r > 130) & (g < 90) & (b < 90)
    red_mask_u8 = (red_mask * 255).astype(np.uint8)

    # Create character mask / depth:
    # The character is centered. Let's create a radial/elliptical prior centered on character
    y_coords, x_coords = np.ogrid[:h, :w]
    center_x, center_y = w / 2.0, h * 0.52
    
    # Distance from center normalized
    dist_norm = np.sqrt(((x_coords - center_x) / (w * 0.42)) ** 2 + ((y_coords - center_y) / (h * 0.48)) ** 2)
    center_weight = np.clip(1.0 - dist_norm * 0.85, 0.0, 1.0)
    # Smooth cosine curve
    center_weight = 0.5 - 0.5 * np.cos(center_weight * np.pi)

    # Face & chest region boost
    face_dist = np.sqrt(((x_coords - center_x) / (w * 0.22)) ** 2 + ((y_coords - h * 0.38) / (h * 0.28)) ** 2)
    face_weight = np.clip(1.0 - face_dist, 0.0, 1.0)

    # Compute luminance inversion for dark hair / dark clothing, but face is bright
    # In depth maps: White (255) = closer to camera, Black (0) = far back
    depth = np.zeros((h, w), dtype=np.float32)
    
    # Base depth from character presence in center
    depth = center_weight * 0.75 + face_weight * 0.25

    # Refine with edges and luminance to give volumetric face & hair feeling
    # Smooth bilateral to preserve contours
    smooth_gray = cv2.bilateralFilter(gray, 9, 75, 75) / 255.0
    
    # Add subtle relief based on features
    relief = (1.0 - np.abs(smooth_gray - 0.5) * 0.6)
    depth = depth * 0.8 + relief * 0.2 * center_weight

    # Text layer should be slightly behind character face
    depth[red_mask] = np.maximum(depth[red_mask] * 0.4, 0.2)

    # Normalize to 0-255
    depth_u8 = np.clip(depth * 255, 0, 255).astype(np.uint8)
    
    # Gaussian blur for butter-smooth displacement in WebGL shader without tearing
    depth_blurred = cv2.GaussianBlur(depth_u8, (15, 15), 0)

    cv2.imwrite('public/assets/character-depth.png', depth_blurred)
    print("Saved public/assets/character-depth.png")

    # Also generate a manuscript background texture (parchment with cursive manuscript lines & vignette)
    bg_canvas = np.full((1024, 1024, 3), (225, 230, 234), dtype=np.uint8) # BGR for #EAE6DF
    # Add subtle aged noise
    noise = np.random.normal(0, 7, (1024, 1024, 3)).astype(np.int16)
    bg_canvas = np.clip(bg_canvas.astype(np.int16) + noise, 0, 255).astype(np.uint8)

    # Add dark vignette around the edges
    y_bg, x_bg = np.ogrid[:1024, :1024]
    vignette = np.sqrt(((x_bg - 512) / 512) ** 2 + ((y_bg - 512) / 512) ** 2)
    vig_factor = np.clip(1.0 - (vignette - 0.55) * 1.6, 0.0, 1.0)
    vig_factor = np.repeat(vig_factor[:, :, np.newaxis], 3, axis=2)
    bg_canvas = (bg_canvas * vig_factor).astype(np.uint8)

    cv2.imwrite('public/assets/manuscript-bg.jpg', bg_canvas)
    print("Saved public/assets/manuscript-bg.jpg")

    # Generate noise texture for GLSL displacement & film grain
    noise_tex = np.random.randint(0, 256, (512, 512), dtype=np.uint8)
    cv2.imwrite('public/assets/noise-texture.png', noise_tex)
    print("Saved public/assets/noise-texture.png")

print("Asset preparation completed successfully.")

