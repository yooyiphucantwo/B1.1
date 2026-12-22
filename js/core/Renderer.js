import * as THREE from "three";

export { THREE };

export class GameRenderer {
  constructor(canvas, quality = "medium") {
    this.canvas = canvas;
    this.THREE = THREE;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x93a9c6);
    this.scene.fog = new THREE.Fog(0x93a9c6, 24, 52);
    this.camera = new THREE.PerspectiveCamera(74, 1, 0.08, 70);
    this.camera.rotation.order = "YXZ";
    this.raycaster = new THREE.Raycaster();
    this.center = new THREE.Vector2(0, 0);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.addLighting();
    this.applyQuality(quality);
    this.resize();
  }

  addLighting() {
    const hemi = new THREE.HemisphereLight(0xe7efff, 0x66516a, 1.55);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffe6d4, 2.15);
    key.position.set(-5, 9, 5);
    key.castShadow = true;
    key.shadow.autoUpdate = false;
    key.shadow.needsUpdate = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -14;
    key.shadow.camera.right = 14;
    key.shadow.camera.top = 14;
    key.shadow.camera.bottom = -14;
    this.scene.add(key);
    const fill = new THREE.PointLight(0x8fcfff, 0.65, 18);
    fill.position.set(4, 3.1, -5);
    this.scene.add(fill);
  }

  applyQuality(quality) {
    const dpr = window.devicePixelRatio || 1;
    const presets = {
      low: { ratio: Math.min(dpr, 0.85), shadows: false, shadowSize: 256 },
      medium: { ratio: Math.min(dpr, 1.0), shadows: true, shadowSize: 512 },
      high: { ratio: Math.min(dpr, 1.5), shadows: true, shadowSize: 1024 }
    };
    const preset = presets[quality] || presets.medium;
    this.renderer.setPixelRatio(preset.ratio);
    this.renderer.shadowMap.enabled = preset.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene.traverse((object) => {
      if (object.isLight && object.isDirectionalLight && object.castShadow) {
        if (object.shadow.map) {
          object.shadow.map.dispose();
          object.shadow.map = null;
        }
        object.shadow.mapSize.set(preset.shadowSize, preset.shadowSize);
        object.shadow.needsUpdate = true;
      }
    });
    this.resize();
  }

  resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  render() { this.renderer.render(this.scene, this.camera); }
  dispose() { this.renderer.dispose(); }
}
