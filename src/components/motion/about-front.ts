import * as THREE from "three";

export function createAboutFront(host: HTMLElement, cream: string) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
  } catch {
    return;
  }
  const geometry = new THREE.PlaneGeometry(2, 2);
  const uniforms = {
    uProgress: { value: 0 },
    uCream: { value: new THREE.Color(cream) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uProgress;
      uniform vec3 uCream;
      float hash(vec2 p) {
        p = fract(p * vec2(0.1031, 0.1030));
        p += dot(p, p.yx + 33.33);
        return fract((p.x + p.y) * p.x);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      void main() {
        float p = uProgress;
        // The front clears both edges even at maximum noise displacement.
        float front = mix(-0.13, 1.13, p);
        float shape = noise(vec2(vUv.x * 4.7 + 2.0, p * 2.1 + vUv.y * 0.8)) - 0.5;
        shape += 0.32 * (noise(vUv * vec2(14.0, 7.0) + vec2(0.0, p * 2.4)) - 0.5);
        shape += 0.11 * (noise(vUv * vec2(31.0, 18.0)) - 0.5);
        front += sin(p * 3.14159) * (shape * 0.36 + 0.085 * sin(vUv.x * 6.283 + 0.6));
        float opacity = smoothstep(-0.07, 0.055, vUv.y - front);
        gl_FragColor = vec4(uCream, opacity);
        #include <colorspace_fragment>
      }
    `,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const plane = new THREE.Mesh(geometry, material);
  plane.frustumCulled = false;
  scene.add(plane);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "about-front-canvas";
  host.append(renderer.domElement);

  let failed = false;
  renderer.debug.onShaderError = () => {
    failed = true;
  };
  const resize = (width: number, height: number) => {
    if (!width || !height) return;
    const scale = Math.min(1, 960 / Math.max(width, height));
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    if (renderer.domElement.width === w && renderer.domElement.height === h)
      return;
    renderer.setSize(w, h, false);
    // Resizing clears the drawing buffer even when scroll progress is unchanged.
    if (!failed && !renderer.getContext().isContextLost())
      renderer.render(scene, camera);
  };
  resize(host.clientWidth, host.clientHeight);
  const observer = new ResizeObserver(([entry]) => {
    resize(entry.contentRect.width, entry.contentRect.height);
  });
  observer.observe(host);
  return {
    render(progress: number) {
      if (failed || renderer.getContext().isContextLost()) return false;
      uniforms.uProgress.value = progress;
      renderer.render(scene, camera);
      return !failed;
    },
    dispose() {
      observer.disconnect();
      renderer.domElement.remove();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
