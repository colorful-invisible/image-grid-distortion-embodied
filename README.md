# Grid Distortion - Embodied

A generative art project that creates dynamic image deformations controlled by body pose landmarks using MediaPipe pose detection.

## Features

- **Real-time Pose Tracking**: Uses MediaPipe to track left hand, right hand, and left knee positions
- **Orthogonal Grid Deformation**: 3×3 grid structure with proportional compensation for smooth distortions
- **Interactive Controls**:
  - Press `D` to toggle debug visualization (shows grid, anchor points, and landmark dots)
  - Press `H` to toggle camera feed overlay in bottom-right corner

## How to Use

1. Allow camera access when prompted
2. Move your hands and left knee to deform the image in real-time
3. Use `D` to show/hide debug visualization
4. Use `H` to show/hide camera feed preview
