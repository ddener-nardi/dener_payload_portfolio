"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

// A full-screen shader adds moving light to the CSS atmosphere, without a 3D object in front of the portrait.
export default function AmbientLight({
  intensity,
  color,
}: {
  intensity: number;
  color: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uTime: { value: 0 },
      uIntensity: { value: intensity },
      uColor: { value: new THREE.Color(color) },
      uAspect: { value: 1 },
    };
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader:
        "varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position,1.0);}",
      fragmentShader: `precision mediump float;
        varying vec2 vUv; uniform float uTime; uniform float uIntensity; uniform float uAspect; uniform vec3 uColor;
        void main(){
          vec2 p=vUv; p.x*=uAspect;
          vec2 a=vec2((0.22+sin(uTime*0.15)*0.09)*uAspect,0.78+cos(uTime*0.12)*0.09);
          float glow=exp(-length((p-a)*vec2(1.0,0.78))*4.5);
          float beam=exp(-pow((vUv.x+vUv.y*0.45-0.66-sin(uTime*0.1)*0.05)*8.0,2.0));
          gl_FragColor=vec4(uColor,(glow*0.65+beam*0.12)*uIntensity);
        }`,
    });
    scene.add(new THREE.Mesh(geometry, material));
    let visible = true;
    let elapsed = 0;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height);
      uniforms.uAspect.value = rect.width / Math.max(1, rect.height);
      renderer.render(scene, camera);
    };
    const tick = (_time: number, delta: number) => {
      if (!visible || document.hidden) return;
      elapsed += Math.min(delta, 50) / 1000;
      uniforms.uTime.value = elapsed;
      renderer.render(scene, camera);
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
    });
    const resizer = new ResizeObserver(resize);
    const contextLost = (event: Event) => {
      event.preventDefault();
      gsap.ticker.remove(tick);
      renderer.domElement.style.display = "none";
    };
    renderer.domElement.addEventListener("webglcontextlost", contextLost);
    observer.observe(container);
    resizer.observe(container);
    resize();
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      resizer.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [intensity, color]);
  return <div ref={host} aria-hidden="true" className="ambient-light" />;
}
