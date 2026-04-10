import { useGLTF } from "@react-three/drei";
import { MODEL_ASSET_PATHS } from "../config/assetManifest";

let hasPreloadedAssets = false;

export function preloadGameAssets() {
  if (hasPreloadedAssets) {
    return;
  }

  MODEL_ASSET_PATHS.forEach((assetPath) => {
    useGLTF.preload(assetPath);
  });

  hasPreloadedAssets = true;
}
