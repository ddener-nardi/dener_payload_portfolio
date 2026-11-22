export const signalFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uPortrait;
  uniform vec2 uFit;
  uniform vec2 uSize;
  uniform float uProgress;
  uniform vec3 uRipple;
  uniform float uTime;

  float noise(float value) {
    return fract(sin(value * 127.1) * 43758.5453);
  }

  vec4 portraitAt(vec2 uv) {
    vec2 imageUv = (uv - 0.5) / uFit + 0.5;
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

    // Texture coordinates grow up from the bottom of the portrait.
    float front = mix(-3.0, uSize.y + 3.0, uProgress);
    float row = vUv.y * uSize.y;
    float distanceFromFront = front - row;
    float coverage = smoothstep(-1.0, 2.0, distanceFromFront);
    if (coverage <= 0.0) discard;

    float tick = floor(uTime * 22.0);
    float band = floor(row / 7.0);
    float nearFront = 1.0 - smoothstep(0.0, 38.0, abs(distanceFromFront));
    float entrance = step(uProgress, 0.999) * nearFront;
    float tear = step(0.36, noise(band * 1.7 + tick * 17.0));
    float shift = (noise(band + tick * 3.3) - 0.5) * 42.0 * tear * entrance;
    vec2 sampleUv = vUv + vec2(shift / uSize.x, 0.0);
    vec4 sampleColor = portraitAt(sampleUv);

    float fringe = entrance * 2.5 / uSize.x;
    float red = portraitAt(sampleUv + vec2(fringe, 0.0)).r;
    float blue = portraitAt(sampleUv - vec2(fringe, 0.0)).b;
    vec3 color = mix(sampleColor.rgb, vec3(red, sampleColor.g, blue), entrance * 0.7);
    float grain = noise(floor(vUv.x * uSize.x) + row * 57.0 + tick * 131.0) - 0.5;
    float scanline = entrance * (1.0 - smoothstep(0.0, 2.0, abs(distanceFromFront - 2.0)));
    color += grain * 0.18 * entrance + scanline * vec3(0.12, 0.29, 0.17);

    gl_FragColor = vec4(color, sampleColor.a * coverage);
    #include <colorspace_fragment>
  }
`;
