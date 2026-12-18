export const signalFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uPortrait;
  uniform vec2 uFit;
  uniform vec2 uSize;
  uniform float uPositionY;
  uniform vec3 uRipple;
  uniform float uTime;

  vec4 portraitAt(vec2 uv) {
    vec2 anchor = vec2(0.5, 1.0 - uPositionY);
    vec2 imageUv = (uv - anchor) / uFit + anchor;
    if (any(lessThan(imageUv, vec2(0.0))) || any(greaterThan(imageUv, vec2(1.0)))) {
      return vec4(0.0);
    }
    return texture2D(uPortrait, imageUv);
  }

  void main() {
    if (uRipple.z > 0.001) {
      vec2 offset = (vUv - uRipple.xy) * uSize;
      float distancePx = length(offset);
      vec2 direction = offset / max(distancePx, 1.0);
      float radius = clamp(uSize.x * 0.26, 86.0, 185.0);
      float edge = 1.0 - smoothstep(0.0, radius, distancePx);
      float center = smoothstep(0.0, 20.0, distancePx);
      float wave = sin(distancePx * 0.062 - uTime * 5.1)
        + 0.37 * sin(distancePx * 0.036 - uTime * 3.3 + 1.4);
      vec2 refraction = direction * wave * edge * center * uRipple.z * 9.5;
      gl_FragColor = portraitAt(vUv + refraction / uSize);
      #include <colorspace_fragment>
      return;
    }

    gl_FragColor = portraitAt(vUv);
    #include <colorspace_fragment>
  }
`;
