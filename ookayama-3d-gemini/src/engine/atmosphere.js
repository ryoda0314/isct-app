/**
 * Physically-Inspired Atmospheric Sky, Tokyo Solar Ephemeris (35.605°N),
 * Dynamic Lighting, Fog & Starfield Shader.
 */
import * as THREE from 'three';

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uGroundColor;
  uniform vec3 uSunColor;
  uniform float uNightFactor;
  uniform float uTime;

  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float y = dir.y;

    // Sky vertical Rayleigh gradient
    float horizonBlend = pow(1.0 - max(y, 0.0), 2.8);
    vec3 sky = mix(uZenithColor, uHorizonColor, horizonBlend);

    // Below horizon smooth blend
    if (y < 0.0) {
      sky = mix(uHorizonColor, uGroundColor, smoothstep(0.0, -0.22, y));
    }

    // Mie forward scattering & sun disc
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float mieGlow = pow(sunDot, 10.0) * 0.42 + pow(sunDot, 120.0) * 0.75;
    float sunDisc = smoothstep(0.99935, 0.99978, sunDot);
    float sunVis = smoothstep(-0.08, 0.08, uSunDir.y);

    sky += uSunColor * (mieGlow * (1.0 - uNightFactor * 0.85) + sunDisc * 2.8) * sunVis;

    // Warm sunset/sunrise twilight band near horizon toward sun azimuth
    float twilight = smoothstep(-0.18, 0.12, uSunDir.y) * (1.0 - smoothstep(0.08, 0.38, uSunDir.y));
    float azGlow = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0), 2.5);
    sky += vec3(1.0, 0.42, 0.18) * twilight * azGlow * pow(1.0 - abs(y), 4.0) * 0.72;

    // Procedural twinkling stars & subtle Tokyo skyline light dome at night
    if (uNightFactor > 0.02 && y > 0.01) {
      vec3 starGrid = floor(dir * 290.0);
      float h = hash(starGrid);
      if (h > 0.9955) {
        float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + h * 120.0);
        float starBright = smoothstep(0.9955, 0.9998, h) * twinkle * uNightFactor * smoothstep(0.04, 0.28, y);
        vec3 starTint = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.92, 0.78), fract(h * 73.1));
        sky += starTint * starBright * 1.45;
      }
      // Subtle warm Tokyo urban horizon glow
      sky += vec3(0.16, 0.12, 0.22) * pow(1.0 - y, 6.0) * uNightFactor * 0.65;
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

// Solar declination by season (Tokyo 35.605°N)
const SEASON_DECLINATION = {
  spring: 6.5,   // Early April (Sakura full bloom)
  summer: 22.8,  // Mid-summer
  autumn: -10.5, // Late November (Ginkgo peak)
  winter: -22.5, // Mid-winter
};

export class AtmosphereSystem {
  constructor(scene) {
    this.scene = scene;
    this.hour = 15.15;
    this.season = 'spring';
    this.nightFactor = 0;

    // Sky dome
    const skyGeo = new THREE.SphereGeometry(2800, 48, 32);
    this.skyUniforms = {
      uSunDir: { value: new THREE.Vector3(0.4, 0.6, 0.4) },
      uZenithColor: { value: new THREE.Color('#1d56a8') },
      uHorizonColor: { value: new THREE.Color('#a8d0f0') },
      uGroundColor: { value: new THREE.Color('#1b2538') },
      uSunColor: { value: new THREE.Color('#fff5e0') },
      uNightFactor: { value: 0 },
      uTime: { value: 0 },
    };
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.skyMesh.renderOrder = -100;
    scene.add(this.skyMesh);

    // Primary Sun Directional Light with crisp high-res shadow map
    this.sunLight = new THREE.DirectionalLight('#fff8eb', 2.4);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(4096, 4096);
    this.sunLight.shadow.camera.near = 60;
    this.sunLight.shadow.camera.far = 1650;
    const d = 560;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.04;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    // Soft Moon / Fill Directional Light for night clarity
    this.moonLight = new THREE.DirectionalLight('#7ea8e8', 0.25);
    this.moonLight.position.set(-220, 320, -180);
    scene.add(this.moonLight);

    // Hemisphere Sky/Ground ambient bounce
    this.hemiLight = new THREE.HemisphereLight('#9ec7f8', '#3c4957', 0.85);
    scene.add(this.hemiLight);

    // Fog synced dynamically with horizon color
    this.fog = new THREE.FogExp2('#a8d0f0', 0.00058);
    scene.fog = this.fog;

    this.update(this.hour, this.season, 0);
  }

  /** Compute real solar direction at 35.605°N, 139.683°E (JST UTC+9) */
  computeSunDirection(hour, season) {
    const lat = (35.605 * Math.PI) / 180;
    const decl = ((SEASON_DECLINATION[season] ?? 6.5) * Math.PI) / 180;
    // Solar noon in Tokyo (139.68°E vs 135°E JST meridian) is ~11:41 JST
    const solarNoon = 11.69;
    const hourAngle = ((hour - solarNoon) * 15 * Math.PI) / 180;

    const sinAlt =
      Math.sin(lat) * Math.sin(decl) +
      Math.cos(lat) * Math.cos(decl) * Math.cos(hourAngle);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

    const cosAz =
      (Math.sin(decl) - Math.sin(lat) * sinAlt) /
      (Math.cos(lat) * Math.cos(alt) + 1e-6);
    let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    if (hourAngle > 0) az = 2 * Math.PI - az; // afternoon is west

    // Three.js coords: +X = East, -Z = North, +Z = South, +Y = Up
    const cosAlt = Math.cos(alt);
    const x = Math.sin(az) * cosAlt;
    const z = -Math.cos(az) * cosAlt;
    const y = Math.sin(alt);
    return { dir: new THREE.Vector3(x, y, z).normalize(), altitudeDeg: (alt * 180) / Math.PI };
  }

  update(hour, season, elapsedTime = 0) {
    this.hour = hour;
    this.season = season;
    this.skyUniforms.uTime.value = elapsedTime;

    const { dir, altitudeDeg } = this.computeSunDirection(hour, season);
    this.skyUniforms.uSunDir.value.copy(dir);

    // Smooth day / golden-hour / twilight / night blending
    const dayT = THREE.MathUtils.smoothstep(altitudeDeg, -4, 18);
    const goldenT =
      THREE.MathUtils.smoothstep(altitudeDeg, -7, 4) *
      (1 - THREE.MathUtils.smoothstep(altitudeDeg, 8, 22));
    const nightT = 1 - THREE.MathUtils.smoothstep(altitudeDeg, -8, 6);
    this.nightFactor = nightT;
    this.skyUniforms.uNightFactor.value = nightT;

    // Palette per season
    const dayZenith =
      season === 'winter' ? new THREE.Color('#144796') :
      season === 'autumn' ? new THREE.Color('#1c559e') :
      season === 'summer' ? new THREE.Color('#155cb8') :
      new THREE.Color('#1e62b8');

    const dayHorizon =
      season === 'spring' ? new THREE.Color('#c8dff5') :
      season === 'summer' ? new THREE.Color('#b8daf8') :
      season === 'autumn' ? new THREE.Color('#d2dbe8') :
      new THREE.Color('#c4d8ec');

    const goldenZenith = new THREE.Color('#273a6b');
    const goldenHorizon = new THREE.Color('#f28b50');

    const nightZenith = new THREE.Color('#040917');
    const nightHorizon = new THREE.Color('#101d38');

    const zenith = nightZenith.clone().lerp(dayZenith, dayT).lerp(goldenZenith, goldenT * 0.65);
    const horizon = nightHorizon.clone().lerp(dayHorizon, dayT).lerp(goldenHorizon, goldenT * 0.85);
    const sunCol = new THREE.Color('#ff8c42').lerp(new THREE.Color('#fff7e8'), THREE.MathUtils.smoothstep(altitudeDeg, 2, 24));

    this.skyUniforms.uZenithColor.value.copy(zenith);
    this.skyUniforms.uHorizonColor.value.copy(horizon);
    this.skyUniforms.uSunColor.value.copy(sunCol);
    this.skyUniforms.uGroundColor.value.copy(nightHorizon).lerp(new THREE.Color('#475569'), dayT * 0.6);

    // Position Sun light (clamp slight elevation above horizon so shadows stay clean at twilight)
    const lightDir = dir.clone();
    if (lightDir.y < 0.08) {
      lightDir.y = 0.08;
      lightDir.normalize();
    }
    this.sunLight.position.copy(lightDir).multiplyScalar(780);
    this.sunLight.color.copy(sunCol);
    this.sunLight.intensity = THREE.MathUtils.lerp(0.0, season === 'summer' ? 2.75 : 2.45, dayT);
    this.sunLight.castShadow = dayT > 0.05;

    // Moon & ambient bounce
    this.moonLight.intensity = THREE.MathUtils.lerp(0.18, 0.72, nightT);
    this.hemiLight.color.copy(new THREE.Color('#283c63')).lerp(new THREE.Color('#a8d0fa'), dayT);
    this.hemiLight.groundColor.copy(new THREE.Color('#141c2c')).lerp(new THREE.Color('#5a564f'), dayT);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.45, 0.95, dayT);

    // Fog synchronized to horizon
    this.fog.color.copy(horizon);
    this.fog.density = THREE.MathUtils.lerp(0.00048, 0.00056, dayT) + goldenT * 0.00012;

    return { altitudeDeg, nightFactor: nightT, goldenFactor: goldenT };
  }

  getPhaseLabel(hour, lang = 'ja') {
    if (lang === 'en') {
      if (hour < 5.0 || hour >= 19.5) return '🌙 Night · Clear';
      if (hour < 7.2) return '🌅 Sunrise';
      if (hour < 11.0) return '☀ Morning';
      if (hour < 15.5) return '☀ Afternoon';
      if (hour < 18.2) return '🌇 Golden Hour';
      return '🌆 Twilight';
    }
    if (hour < 5.0 || hour >= 19.5) return '🌙 夜間 · 星空';
    if (hour < 7.2) return '🌅 朝焼け · 早朝';
    if (hour < 11.0) return '☀ 午前 · 快晴';
    if (hour < 15.5) return '☀ 午後 · 晴天';
    if (hour < 18.2) return '🌇 マジックアワー';
    return '🌆 トワイライト';
  }
}
