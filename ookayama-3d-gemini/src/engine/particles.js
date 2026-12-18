/**
 * GPU-Accelerated Seasonal Particle System
 * - Spring: Iconic Ookayama Sakura Petals drifting on campus breeze
 * - Summer: Subtle sunlit atmospheric motes
 * - Autumn: Golden Ginkgo & Maple leaves
 * - Winter: Soft crystalline snow flurries
 */
import * as THREE from 'three';

const PARTICLE_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uFallSpeed;
  uniform float uWindSpeed;
  uniform float uSizeScale;
  uniform vec3 uAreaMin;
  uniform vec3 uAreaSize;

  varying float vSeed;
  varying float vAlpha;

  void main() {
    vSeed = aSeed;
    vec3 pos = position;

    float t = uTime;
    // Seamless wrap within campus bounding volume
    pos.y = uAreaMin.y + mod(pos.y - t * uFallSpeed * (0.7 + fract(aSeed * 7.3) * 0.6), uAreaSize.y);
    pos.x = uAreaMin.x + mod(pos.x + t * uWindSpeed + sin(t * 0.9 + aSeed * 25.0) * 6.0, uAreaSize.x);
    pos.z = uAreaMin.z + mod(pos.z + t * uWindSpeed * 0.45 + cos(t * 0.75 + aSeed * 19.0) * 5.0, uAreaSize.z);

    // Fade gently near top and ground
    float hNorm = (pos.y - uAreaMin.y) / uAreaSize.y;
    vAlpha = smoothstep(0.0, 0.12, hNorm) * (1.0 - smoothstep(0.86, 1.0, hNorm));

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aSize * uSizeScale) * (320.0 / max(-mvPos.z, 10.0)), 1.5, 18.0);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uMode; // 0=sakura, 1=summer, 2=autumn, 3=snow
  uniform float uTime;
  uniform float uOpacity;

  varying float vSeed;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float ang = uTime * (1.6 + fract(vSeed * 13.7) * 2.0) + vSeed * 6.283;
    float c = cos(ang), s = sin(ang);
    vec2 p = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);

    float shape = 0.0;
    if (uMode < 0.5) {
      // Sakura petal silhouette with subtle tip notch
      vec2 q = vec2(p.x * 1.45, p.y);
      float d = length(q) - 0.36;
      float notch = smoothstep(0.08, 0.25, p.y) * smoothstep(0.12, 0.0, abs(p.x));
      shape = smoothstep(0.04, -0.05, d + notch * 0.14);
    } else if (uMode < 1.5) {
      // Soft glowing summer light mote
      shape = smoothstep(0.45, 0.0, length(uv));
    } else if (uMode < 2.5) {
      // Fan-shaped Ginkgo leaf
      float r = length(p - vec2(0.0, -0.18));
      float a = atan(p.x, p.y + 0.18);
      float fan = smoothstep(0.95, 0.72, abs(a)) * smoothstep(0.48, 0.40, r) * smoothstep(0.04, 0.12, r);
      shape = fan;
    } else {
      // Soft snowflake
      float d = length(uv);
      shape = smoothstep(0.42, 0.06, d);
    }

    if (shape < 0.04) discard;
    vec3 col = mix(uColorA, uColorB, fract(vSeed * 31.7));
    gl_FragColor = vec4(col, shape * vAlpha * uOpacity);
  }
`;

export class SeasonalParticles {
  constructor(scene) {
    const COUNT = 2600;
    const positions = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT);
    const sizes = new Float32Array(COUNT);

    // Focus density heavily over Main Bldg Sakura Promenade, East/West/North campus
    for (let i = 0; i < COUNT; i++) {
      const cluster = i < 1100; // denser near Main Building & Sakura avenue
      const x = cluster ? (Math.random() - 0.5) * 320 + 40 : (Math.random() - 0.5) * 950;
      const z = cluster ? (Math.random() - 0.5) * 280 - 40 : (Math.random() - 0.5) * 900;
      const y = 8 + Math.random() * 88;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      seeds[i] = Math.random();
      sizes[i] = 2.6 + Math.random() * 3.4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    this.uniforms = {
      uTime: { value: 0 },
      uFallSpeed: { value: 2.6 },
      uWindSpeed: { value: 4.5 },
      uSizeScale: { value: 1.35 },
      uAreaMin: { value: new THREE.Vector3(-480, 6, -450) },
      uAreaSize: { value: new THREE.Vector3(960, 92, 900) },
      uColorA: { value: new THREE.Color('#ffd1e6') },
      uColorB: { value: new THREE.Color('#fff1f7') },
      uMode: { value: 0 },
      uOpacity: { value: 0.92 },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.setSeason('spring');
  }

  setSeason(season) {
    if (season === 'spring') {
      this.uniforms.uMode.value = 0;
      this.uniforms.uColorA.value.set('#ffb8d9');
      this.uniforms.uColorB.value.set('#fff3f8');
      this.uniforms.uFallSpeed.value = 2.4;
      this.uniforms.uWindSpeed.value = 4.8;
      this.uniforms.uSizeScale.value = 1.45;
      this.uniforms.uOpacity.value = 0.92;
    } else if (season === 'summer') {
      this.uniforms.uMode.value = 1;
      this.uniforms.uColorA.value.set('#e8ffb8');
      this.uniforms.uColorB.value.set('#ffffff');
      this.uniforms.uFallSpeed.value = -0.35; // gently rising sunlit dust
      this.uniforms.uWindSpeed.value = 1.4;
      this.uniforms.uSizeScale.value = 0.95;
      this.uniforms.uOpacity.value = 0.28;
    } else if (season === 'autumn') {
      this.uniforms.uMode.value = 2;
      this.uniforms.uColorA.value.set('#f5b82e');
      this.uniforms.uColorB.value.set('#d95f18');
      this.uniforms.uFallSpeed.value = 3.2;
      this.uniforms.uWindSpeed.value = 5.4;
      this.uniforms.uSizeScale.value = 1.55;
      this.uniforms.uOpacity.value = 0.92;
    } else {
      this.uniforms.uMode.value = 3;
      this.uniforms.uColorA.value.set('#eef6ff');
      this.uniforms.uColorB.value.set('#ffffff');
      this.uniforms.uFallSpeed.value = 4.2;
      this.uniforms.uWindSpeed.value = 2.6;
      this.uniforms.uSizeScale.value = 1.25;
      this.uniforms.uOpacity.value = 0.86;
    }
  }

  update(elapsed) {
    this.uniforms.uTime.value = elapsed;
  }
}
