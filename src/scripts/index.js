import p5 from "p5";
import { mediaPipe } from "./poseModelMediaPipe";
import { initializeCamCapture, updateFeedDimensions } from "./videoFeedUtils";
import { getMappedLandmarks } from "./landmarksHandler";
import { OrthogonalGridDeform } from "./orthogonalGridDeform";
import img01 from "url:../assets/images/THEATER_02.png";

const IMAGE_PATH = img01;

new p5((sk) => {
  let camFeed;
  let gridDeform;
  let showDebug = true;
  let showCamFeed = false;

  sk.preload = () => {
    gridDeform = new OrthogonalGridDeform(sk, IMAGE_PATH);
    gridDeform.preload();
  };

  sk.setup = () => {
    sk.createCanvas(sk.windowWidth, sk.windowHeight, sk.WEBGL);
    camFeed = initializeCamCapture(sk, mediaPipe);
    gridDeform.setup();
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

      // Calculate feed dimensions maintaining aspect ratio
      const feedWidth = sk.width / 5;
      const feedAspect = camFeed.width / camFeed.height;
      const feedHeight = feedWidth / feedAspect;

      // Position: 24px from bottom and right edges
      const feedX = sk.width - feedWidth - 24;
      const feedY = sk.height - feedHeight - 24;

      // Draw camera feed
      sk.image(camFeed, feedX, feedY, feedWidth, feedHeight);

      // Optional: Add a subtle border
      sk.noFill();
      sk.stroke(255);
      sk.strokeWeight(2);
      sk.rect(feedX, feedY, feedWidth, feedHeight);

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
  };
});
