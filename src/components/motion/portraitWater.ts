import * as THREE from "three";
import { signalFragmentShader } from "./portraitSignal";

type Ripple = { x: number; y: number; strength: number };

export type PortraitWater = {
  render(progress: number, time?: number, ripple?: Ripple): boolean;
  dispose(): void;
};

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uPortrait;
  uniform vec2 uFit;
  uniform float uProgress;
  uniform vec3 uWaterTint;

  vec4 portraitAt(vec2 uv) {
    vec2 imageUv = (uv - 0.5) / uFit + 0.5;
    if (any(lessThan(imageUv, vec2(0.0))) || any(greaterThan(imageUv, vec2(1.0)))) {
      return vec4(0.0);
    }
    vec4 pixel = texture2D(uPortrait, imageUv);
    return vec4(pixel.rgb * pixel.a, pixel.a);
  }

  void main() {
    float flow = uProgress * 9.0;
    float wave = sin(vUv.x * 16.0 + flow) * 0.026
      + sin(vUv.x * 39.0 - flow * 1.4) * 0.011;
    float surface = mix(-0.14, 1.15, uProgress) + wave;
    float depth = surface - vUv.y;
    float coverage = smoothstep(-0.026, 0.073, depth);
    if (coverage < 0.001) discard;

    float cloud = sin(vUv.x * 13.0 + vUv.y * 16.0 - flow)
      * sin(vUv.y * 19.0 - vUv.x * 10.0 + flow * 0.7) * 0.5 + 0.5;
    float murk = (1.0 - smoothstep(0.52, 1.0, uProgress))
      * mix(0.58, 1.0, 1.0 - smoothstep(0.02, 0.43, depth))
      * mix(0.67, 1.0, cloud);
    vec2 refraction = vec2(
      sin(vUv.y * 40.0 + vUv.x * 9.0 - flow * 1.9)
        + 0.4 * sin(vUv.y * 82.0 + flow * 1.3),
      sin(vUv.x * 25.0 - vUv.y * 20.0 + flow * 1.4)
    ) * murk * vec2(0.024, 0.012);
    vec2 uv = vUv + refraction;
    vec2 blur = vec2(0.025, 0.017) * murk;
    vec4 pixel = portraitAt(uv) * 0.4
      + portraitAt(uv + vec2(blur.x, 0.0)) * 0.15
      + portraitAt(uv - vec2(blur.x, 0.0)) * 0.15
      + portraitAt(uv + vec2(0.0, blur.y)) * 0.15
      + portraitAt(uv - vec2(0.0, blur.y)) * 0.15;

    vec3 color = pixel.rgb / max(pixel.a, 0.001);
    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    vec3 cloudyColor = mix(color * 0.72, uWaterTint * (0.62 + luma), 0.65);
    color = mix(color, cloudyColor, murk * 0.82);
    gl_FragColor = vec4(color, pixel.a * coverage);
    #include <colorspace_fragment>
  }
`;

export function createPortraitWater(
  host: HTMLElement,
  image: HTMLImageElement,
  options: { fit?: "contain" | "cover"; className?: string } = {},
): PortraitWater | undefined {
  return createPortraitEffect(host, image, options);
}

export function createPortraitSignal(
  host: HTMLElement,
  image: HTMLImageElement,
  atmosphere = false,
): PortraitWater | undefined {
  return createPortraitEffect(host, image, {
    signal: true,
    className: "hero-ripple-canvas",
    fit: atmosphere ? "cover" : "contain",
    positionY: atmosphere ? 0.41 : 0.5,
  });
}

function createPortraitEffect(
  host: HTMLElement,
  image: HTMLImageElement,
  options: {
    fit?: "contain" | "cover";
    className?: string;
    signal?: boolean;
    positionY?: number;
  },
): PortraitWater | undefined {
  // A responsive <img> can report density-corrected dimensions that differ
  // from the decoded pixels. Upload a bounded bitmap with explicit dimensions.
  const bitmap = document.createElement("canvas");
  const scale = Math.min(
    1,
    960 / Math.max(image.naturalWidth, image.naturalHeight),
  );
  bitmap.width = Math.max(1, Math.round(image.naturalWidth * scale));
  bitmap.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const pixels = bitmap.getContext("2d");
  if (!pixels) return;
  pixels.drawImage(image, 0, 0, bitmap.width, bitmap.height);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: options.signal ?? false,
    });
  } catch {
    return;
  }

  const canvas = renderer.domElement;
  canvas.className = options.className ?? "hero-portrait-water";
  canvas.setAttribute("aria-hidden", "true");
  renderer.setClearColor(0x000000, 0);

  const texture = new THREE.CanvasTexture(bitmap);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  const uniforms = {
    uPortrait: { value: texture },
    uFit: { value: new THREE.Vector2(1, 1) },
    uProgress: { value: 0 },
    uPositionY: { value: options.positionY ?? 0.5 },
    uRipple: { value: new THREE.Vector3(0.5, 0.5, 0) },
    uTime: { value: 0 },
    uSize: { value: new THREE.Vector2(1, 1) },
    uWaterTint: { value: new THREE.Color("#58796e") },
  };
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: options.signal ? signalFragmentShader : fragmentShader,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(geometry, material);
  quad.frustumCulled = false;
  scene.add(quad);

  let resizePending = true;
  let shaderFailed = false;
  let disposed = false;
  renderer.debug.onShaderError = () => {
    shaderFailed = true;
  };
  const observer = new ResizeObserver(() => {
    resizePending = true;
  });
  observer.observe(host);

  const water = {
    render(progress: number, time = 0, ripple?: Ripple) {
      if (disposed || shaderFailed || renderer.getContext().isContextLost())
        return false;
      if (resizePending) {
        const { width, height } = host.getBoundingClientRect();
        if (width < 1 || height < 1) return false;
        const boxAspect = width / height;
        const imageAspect = image.naturalWidth / image.naturalHeight;
        const fit = options.fit === "cover" ? Math.max : Math.min;
        uniforms.uFit.value.set(
          fit(1, imageAspect / boxAspect),
          fit(1, boxAspect / imageAspect),
        );
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio, 1, 760 / Math.max(width, height)),
        );
        renderer.setSize(width, height, false);
        uniforms.uSize.value.set(width, height);
        resizePending = false;
      }

      uniforms.uProgress.value = progress;
      if (ripple)
        uniforms.uRipple.value.set(ripple.x, ripple.y, ripple.strength);
      else uniforms.uRipple.value.z = 0;
      uniforms.uTime.value = time;
      try {
        renderer.render(scene, camera);
        return !shaderFailed && !renderer.getContext().isContextLost();
      } catch {
        return false;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      texture.dispose();
      material.dispose();
      geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };

  // Compile and upload the texture before showing the canvas.
  const gl = renderer.getContext();
  if (!water.render(options.signal ? 1 : 0) || gl.getError() !== gl.NO_ERROR) {
    water.dispose();
    return;
  }
  host.appendChild(canvas);
  return water;
}
