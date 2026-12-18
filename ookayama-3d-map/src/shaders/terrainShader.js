/**
 * Custom GLSL Enhanced Terrain Material for Ookayama Campus
 *
 * Uses MeshStandardMaterial.onBeforeCompile so it preserves full Three.js PBR lighting,
 * PCF soft shadows, and exponential fog while adding:
 *  - High-frequency procedural soil/grass/paving micro-detail
 *  - Dynamic seasonal palette modulation (spring blossom tint, summer lush, autumn warm, winter snow)
 *  - Real-time GPU anti-aliased Elevation Contours (1m minor / 5m major) via fwidth()
 *  - Optional Elevation Heatmap overlay highlighting Ookayama's 15m valley-to-plateau relief
 *  - Underground X-Ray Blueprint mode (translucent cyan grid exposing B1-B2 Library, Taki Plaza & Tokyu Station)
 *  - Architectural Clay Model mode (minimalist wood/plaster contour aesthetic)
 */
import * as THREE from 'three';
import { CAMPUS_ORIGIN, ELEVATION_SCALE } from '../data/campusData.js';

export function createTerrainMaterial() {
  const customUniforms = {
    uShowContours: { value: 0.0 },
    uShowHeatmap: { value: 0.0 },
    uXRayMode: { value: 0.0 },
    uClayMode: { value: 0.0 },
    uSeason: { value: 0.0 }, // 0=spring, 1=summer, 2=autumn, 3=winter
    uBaseElevation: { value: CAMPUS_ORIGIN.baseElevationM },
    uElevScale: { value: ELEVATION_SCALE },
    uTime: { value: 0.0 },
  };

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.02,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, customUniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNormal;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uShowContours;
        uniform float uShowHeatmap;
        uniform float uXRayMode;
        uniform float uClayMode;
        uniform float uSeason;
        uniform float uBaseElevation;
        uniform float uElevScale;
        uniform float uTime;

        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNormal;

        float tHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float tNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(tHash(i), tHash(i + vec2(1.0, 0.0)), f.x),
            mix(tHash(i + vec2(0.0, 1.0)), tHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        vec3 elevationRamp(float elevM) {
          // 22m (Valley floor) -> 30m (West slope) -> 38m (East plateau)
          float t = clamp((elevM - 22.0) / 16.5, 0.0, 1.0);
          vec3 c0 = vec3(0.08, 0.56, 0.88);
          vec3 c1 = vec3(0.14, 0.78, 0.54);
          vec3 c2 = vec3(0.95, 0.76, 0.18);
          vec3 c3 = vec3(0.92, 0.32, 0.22);
          if (t < 0.35) return mix(c0, c1, t / 0.35);
          if (t < 0.70) return mix(c1, c2, (t - 0.35) / 0.35);
          return mix(c2, c3, (t - 0.70) / 0.30);
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float realElevM = vTerrainWorldPos.y / uElevScale + uBaseElevation;
        float grain = tNoise(vTerrainWorldPos.xz * 0.22) * 0.65 + tNoise(vTerrainWorldPos.xz * 0.85) * 0.35;

        // Subtle slope darkening on Musashino steep cuts
        float slope = 1.0 - clamp(vTerrainWorldNormal.y, 0.0, 1.0);

        // Identify green/grass pixels heuristically from vertex color channel dominance
        float isGreen = smoothstep(0.02, 0.12, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));

        // Seasonal ground modulation
        if (uSeason > 2.5) {
          // Winter crisp snow dusting on grass & slopes
          float snowPatch = smoothstep(0.32, 0.76, grain) * (0.55 + 0.45 * isGreen);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.91, 0.94, 0.98), snowPatch * 0.68);
        } else if (uSeason > 1.5) {
          // Autumn warm muted olive/ochre turf
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.50, 0.29), isGreen * 0.45);
        } else if (uSeason > 0.5) {
          // Summer deeper vibrant chlorophyll
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 1.06, 0.86), isGreen * 0.55);
        } else {
          // Spring soft fresh lawn with faint fallen petals near plaza
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.03, 1.04, 0.96), isGreen * 0.35);
        }

        // Micro grain variation
        diffuseColor.rgb *= (0.93 + grain * 0.14);
        // Steep bank earth tone
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.38, 0.33), smoothstep(0.08, 0.35, slope) * 0.55);

        // Architectural Clay Model Mode
        if (uClayMode > 0.5) {
          float terraceShade = clamp((realElevM - 21.0) / 18.0, 0.0, 1.0);
          vec3 clayCol = mix(vec3(0.80, 0.78, 0.74), vec3(0.93, 0.92, 0.89), terraceShade);
          // Always draw crisp laser-cut contour lines in Clay Model mode
          float step1 = abs(fract(realElevM - 0.5) - 0.5) / max(fwidth(realElevM), 0.001);
          float clayLine = 1.0 - smoothstep(0.0, 1.4, step1);
          diffuseColor.rgb = mix(clayCol, vec3(0.60, 0.56, 0.50), clayLine * 0.55);
        }

        // Elevation Heatmap Overlay
        if (uShowHeatmap > 0.5) {
          vec3 heat = elevationRamp(realElevM);
          diffuseColor.rgb = mix(diffuseColor.rgb, heat, 0.52);
        }

        // GPU Anti-Aliased Topographic Contour Lines (1m minor, 5m major)
        if (uShowContours > 0.5 && uClayMode < 0.5) {
          float fw = max(fwidth(realElevM), 0.001);
          float d1 = abs(fract(realElevM - 0.5) - 0.5) / fw;
          float minorLine = 1.0 - smoothstep(0.0, 1.35, d1);

          float elev5 = realElevM / 5.0;
          float d5 = abs(fract(elev5 - 0.5) - 0.5) / max(fwidth(elev5), 0.001);
          float majorLine = 1.0 - smoothstep(0.0, 1.9, d5);

          vec3 minorCol = vec3(0.18, 0.82, 1.0);
          vec3 majorCol = vec3(1.0, 0.85, 0.25);
          diffuseColor.rgb = mix(diffuseColor.rgb, minorCol, minorLine * 0.42);
          diffuseColor.rgb = mix(diffuseColor.rgb, majorCol, majorLine * 0.82);
        }

        // Underground X-Ray Blueprint Mode
        if (uXRayMode > 0.5) {
          vec2 gCoord = vTerrainWorldPos.xz / 20.0;
          vec2 gDist = abs(fract(gCoord - 0.5) - 0.5) / max(fwidth(gCoord), vec2(0.001));
          float gridLine = 1.0 - min(min(gDist.x, gDist.y), 1.0);
          diffuseColor.rgb = mix(vec3(0.06, 0.16, 0.28), vec3(0.18, 0.78, 1.0), gridLine * 0.55);
          diffuseColor.a = 0.26 + gridLine * 0.22;
        }`
      );
  };

  material.userData.uniforms = customUniforms;
  return material;
}
