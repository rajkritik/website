# 360° Tour Image Guide — Kunal Prasad Property Rentals

All 360° panorama images for `tour.html` must be saved inside the **`images/tour/`** folder.

---

## 1. Required Image Filenames

Every file must be lowercase and end with **`.jpg`**:

| Property Area / Room | Exact File Path | Notes |
| :--- | :--- | :--- |
| **Default Placeholder** | `images/tour/to be updated.jpg` | Shown automatically for any room whose photo is not uploaded yet |
| **Garden Exterior** | `images/tour/garden.jpg` | Courtyard, main entrance & godown approach |
| **Godown (Storage)** | `images/tour/godown.jpg` | Ground-level storage space beside the garden |
| **Ground Floor** | `images/tour/ground.jpg` | Covered bike & cycle parking area |
| **First Floor — Overview Lobby** | `images/tour/first-floor.jpg` | Common corridor/lobby showing all 4 units on Level 01 |
| **First Floor — Single Room A** | `images/tour/first-room-a.jpg` | Unit 01 on Level 01 |
| **First Floor — Shared Bathroom** | `images/tour/first-bath.jpg` | Shared bathroom between Room A & Room B |
| **First Floor — Single Room B** | `images/tour/first-room-b.jpg` | Unit 02 on Level 01 |
| **First Floor — 1BHK Flat** | `images/tour/first-1bhk.jpg` | Independent 1BHK unit on Level 01 |
| **2nd Floor — Overview Lobby** | `images/tour/second-floor.jpg` | Common corridor/lobby showing all 4 units on Level 02 |
| **2nd Floor — Single Room A** | `images/tour/second-room-a.jpg` | Unit 01 on Level 02 |
| **2nd Floor — Shared Bathroom** | `images/tour/second-bath.jpg` | Shared bathroom between Room A & Room B |
| **2nd Floor — Single Room B** | `images/tour/second-room-b.jpg` | Unit 02 on Level 02 |
| **2nd Floor — 1BHK Flat** | `images/tour/second-1bhk.jpg` | Independent 1BHK unit on Level 02 |
| **3rd Floor** | `images/tour/third.jpg` | Owner residence (optional — uses placeholder if omitted) |
| **Terrace** | `images/tour/terrace.jpg` | Open-air rooftop deck (links to 3rd Floor & Garden) |

---

## 2. Folder Structure

```text
your-project-folder/
├── index.html
├── ground-floor.html
├── first-floor.html
├── second-floor.html
├── third-floor.html
├── terrace.html
├── godown.html
├── tour.html
├── availability.js
├── script.js
├── styles.css
├── README.md
└── images/
    └── tour/
        ├── to be updated.jpg
        ├── garden.jpg
        ├── godown.jpg
        ├── ground.jpg
        ├── first-floor.jpg
        ├── first-room-a.jpg
        ├── first-bath.jpg
        ├── first-room-b.jpg
        ├── first-1bhk.jpg
        ├── second-floor.jpg
        ├── second-room-a.jpg
        ├── second-bath.jpg
        ├── second-room-b.jpg
        ├── second-1bhk.jpg
        ├── third.jpg
        └── terrace.jpg

---

## 3. Photo Format, Capture & Resolution Guide

### Recommended Technical Specs
| Specification | Recommended Value | Why It Matters |
| :--- | :--- | :--- |
| **Projection** | **Equirectangular (Full 360° × 180°)** | Required by Pannellum to wrap the photo into a seamless sphere without distortion. |
| **Aspect Ratio** | **Exact 2:1** (`Width = 2 × Height`) | Any other ratio (like `16:9` or `4:3`) will look pinched at the ceiling and floor. |
| **Resolution** | **`4096 × 2048` px** (4K) or **`6144 × 3072` px** (6K) | Sharp enough to zoom in on room details without lag on mid-range Android phones. |
| **File Format** | **Standard `.jpg` (sRGB color space)** | Universal browser support; avoid `.png`, `.webp`, or Apple `.heic` files. |
| **File Size** | **1.5 MB – 3.5 MB per photo** (~80–85% JPEG quality) | Keeps room transitions fast (~1 second) over 4G/5G mobile data. |
| **Max Texture Limit** | **Keep width ≤ `8192` px** | Many mobile GPUs refuse to render WebGL textures wider than `8192` px (causing a black screen). |

---

### How to Capture Clean 360° Photos (Phone vs. 360° Camera)

* **Using a Dedicated 360° Camera (Insta360, Ricoh Theta, GoPro MAX):**
  1. Place the camera on a tripod in the **center of the room** at eye level (~4.5–5 ft high).
  2. Turn on all room lights and open curtains for even exposure (use **HDR mode** if windows are bright).
  3. Stand outside the doorway or behind a wall and trigger the shot via the phone app so you don't appear in the photo.
  4. Export as a **stitched 2:1 Equirectangular `.jpg`** (usually `4096 × 2048` or `5760 × 2880`).

* **Using a Smartphone (Without a 360° Camera):**
  1. Install a 360° panorama app such as **Google Street View (legacy APK)**, **Panorama 360**, **Bimostitch**, or **DMD Panorama**.
  2. Stand in one spot and **rotate the phone around its camera lens** (avoid walking in a circle, which causes stitching seams on walls and doorways).
  3. Capture the full horizontal ring plus the ceiling and floor until the app completes a **2:1 equirectangular sphere**.

---

### Optimizing Photos Before Dropping Into `images/tour/`

* **Compress Large Files:** If your camera exports a 10–15 MB photo, run it through **Squoosh.app** or **TinyJPG** set to **82% JPEG quality** and **`4096 × 2048`** resolution before saving it into `images/tour/`.
* **Verify Dimensions on Windows:** Right-click the `.jpg` → **Properties** → **Details** tab → confirm **Dimensions** show an exact `2:1` ratio (e.g., `4096 × 2048` or `2048 × 1024`).
* **Placeholder Image (`to be updated.jpg`):** Make sure `images/tour/to be updated.jpg` is also saved at **`2048 × 1024` px** (`2:1` ratio) so any unphotographed room renders cleanly inside the viewer.

---

### 4. Two Quick Checks in Your HTML Files
1. **`first-floor.html` & `second-floor.html` links:** If any "360° Tour" buttons on `first-floor.html` or `second-floor.html` still point to `?floor=first-room-a` or `?floor=second-room-a`, update them to **`tour.html?floor=first-floor`** and **`tour.html?floor=second-floor`** so visitors land in your new floor overview lobbies first.
2. **Turn off `hotSpotDebug` before publishing:** Remember that `hotSpotDebug: true` is currently active in `tour.html` so you can align arrows—switch it to `hotSpotDebug: false` once you're done placing hotspots.