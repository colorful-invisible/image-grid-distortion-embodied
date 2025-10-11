# Grid Distortion - Embodied

![Grid Distortion Demo](./readme-images/deform.png)

A generative art project that creates dynamic image deformations controlled by body pose landmarks using MediaPipe pose detection.

## Features

- **Real-time Pose Tracking**: Uses MediaPipe to track left hand, right hand, and left knee positions
- **Orthogonal Grid Deformation**: 3×3 grid structure with proportional compensation for smooth distortions
- **Image Upload System**: Upload custom images (JPG, PNG, WEBP, max 3MB) through the settings panel
- **Interactive Controls**:
  - Press `D` to toggle debug visualization (shows grid, anchor points, and landmark dots)
  - Press `H` to toggle camera feed overlay in bottom-right corner
  - Press `S` to save a snapshot (with 3 seconds timer)
- **Settings Panel**: Slide-out panel for image upload and configuration
