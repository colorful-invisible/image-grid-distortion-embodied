import p5 from "p5";
import { mediaPipe } from "./poseModelMediaPipe";
import { initializeCamCapture, updateFeedDimensions } from "./videoFeedUtils";
import { getMappedLandmarks } from "./landmarksHandler";
import { OrthogonalGridDeform } from "./orthogonalGridDeform";

import { createSettingsPanel } from "./settingsPanel.js";
import { initImageUploadSettings, loadStoredImage } from "./updateSettings.js";
import { saveSnapshot } from "./utils.js";
import img01 from "url:../assets/images/squeeze.jpg";

new p5((sk) => {
  let camFeed;
  let gridDeform;
  let showDebug = true;
  let showCamFeed = false;

  sk.preload = () => {
    gridDeform = new OrthogonalGridDeform(sk, img01);
    gridDeform.preload();
  };

  sk.setup = () => {
    sk.createCanvas(sk.windowWidth, sk.windowHeight, sk.WEBGL);
    camFeed = initializeCamCapture(sk, mediaPipe);
    gridDeform.setup();

    // Make gridDeform available globally for settings
    window.gridDeformInstance = gridDeform;
  };

  sk.draw = () => {
    sk.background(255);
    sk.translate(-sk.width / 2, -sk.height / 2);

    // Get landmarks (left hand, right hand, left knee)
    const landmarksIndex = [15, 16, 25];
    const LM = getMappedLandmarks(sk, mediaPipe, camFeed, landmarksIndex);

    // Extract positions
    const leftHandX = LM.X15;
    const leftHandY = LM.Y15;
    const rightHandX = LM.X16;
    const rightHandY = LM.Y16;
    const leftKneeY = LM.Y25;

    // Update and draw deformed grid
    gridDeform.updateAnchors(
      leftHandX,
      leftHandY,
      rightHandX,
      rightHandY,
      leftKneeY
    );

    gridDeform.draw();

    // Draw camera feed at bottom right if enabled
    if (showCamFeed && camFeed) {
      sk.push();

      function drawGrayThumb(sk, video, x, y, w, h) {
        if (
          !sk._g ||
          sk._g.width !== Math.round(w) ||
          sk._g.height !== Math.round(h)
        ) {
          if (sk._g) sk._g.remove();
          sk._g = sk.createGraphics(Math.round(w), Math.round(h));
        }
        const g = sk._g;
        g.image(video, 0, 0, g.width, g.height);
        g.filter(sk.GRAY);
        sk.image(g, x, y, w, h);
      }

      // Calculate feed dimensions maintaining aspect ratio
      const feedWidth = sk.width / 5;
      const feedAspect = camFeed.width / camFeed.height;
      const feedHeight = feedWidth / feedAspect;

      drawGrayThumb(sk, camFeed, 24, 24, feedWidth, feedHeight);

      // Draw camera feed
      // sk.image(camFeed, feedX, feedY, feedWidth, feedHeight);

      // Optional: Add a subtle border
      sk.noFill();
      sk.stroke(0);
      sk.strokeWeight(1);
      sk.rect(24, 24, feedWidth, feedHeight);

      sk.pop();
    }

    // Debug visualization
    if (showDebug) {
      const landmarkData = {
        leftHandX,
        leftHandY,
        rightHandX,
        rightHandY,
        leftKneeY,
      };
      gridDeform.drawAnchors(landmarkData);
    }
  };

  sk.windowResized = () => {
    sk.resizeCanvas(sk.windowWidth, sk.windowHeight);
    updateFeedDimensions(sk, camFeed, true);
    gridDeform.resize();
  };

  sk.keyPressed = () => {
    if (sk.key === "d" || sk.key === "D") {
      showDebug = !showDebug;
    }
    if (sk.key === "h" || sk.key === "H") {
      showCamFeed = !showCamFeed;
    }
    if (sk.key === "s" || sk.key === "S") {
      console.log("Snapshot will be taken in 3 seconds...");
      setTimeout(() => {
        saveSnapshot(sk, sk.pixelDensity(), 2);
        console.log("Snapshot saved!");
      }, 3000);
    }
  };
});

function init() {
  createSettingsPanel({
    autoHide: true,
    autoHideDelay: 5000,
    initialAutoHideDelay: 3000,
  });

  setTimeout(() => {
    if (window.gridDeformInstance) {
      initImageUploadSettings(window.gridDeformInstance);
      // Load stored image from localStorage if available
      loadStoredImage(window.gridDeformInstance);
    }
  }, 500);
}

init();
