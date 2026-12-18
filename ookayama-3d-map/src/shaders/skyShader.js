/**
 * Custom GLSL Physically-Inspired Atmospheric Scattering Sky Dome
 * + Astronomical Solar Trajectory for Tokyo / Ookayama (35.605°N, 139.683°E)
 *
 * Features:
 * - Rayleigh + Mie horizon scattering with smooth twilight transitions
 * - Procedural multi-octave FBM clouds lit by sun color (golden/magenta sunsets)
 * - Starfield + subtle Milky Way band + Tokyo distant horizon city glow at night
 * - True solar altitude/azimuth variation by season (spring/summer/autumn/winter)
 */
import * as THREE from 'three';

const SEASON_DECLINATION_DEG = {
  spring: 6.0,   // Late March / early April (Cherry Blossom season)
  summer: 22.8,  // Midsummer high sun
  autumn: -10.5, // Late October / November (Golden Ginkgo season)
  winter: -22.5, // Midwinter crisp low sun
};

/**
 * Compute sun direction vector (+X East, +Y Up, -Z North, +Z South)
 * for latitude 35.605°N.
 */
export function computeSolarPosition(hour, season = 'spring') {
  const latRad = (35.605 * Math.PI) / 180;
  const decDeg = SEASON_DECLINATION_DEG[season] ?? 6.0;
  const decRad = (decDeg * Math.PI) / 180;

  // Solar hour angle: solar noon around 11:45 JST in Tokyo
  const hourAngleDeg = (hour - 11.75) * 15.0;
  const hRad = (hourAngleDeg * Math.PI) / 180;

  const sinAlt =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(hRad);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

  const cosAlt = Math.max(0.0001, Math.cos(alt));
  const sinAz = (-Math.cos(decRad) * Math.sin(hRad)) / cosAlt;
  const cosAz = (Math.sin(decRad) - Math.sin(latRad) * sinAlt) / (Math.cos(latRad) * cosAlt);
  const az = Math.atan2(sinAz, cosAz); // 0 = North, PI/2 = East, PI = South, -PI/2 = West

  // Convert (alt, az) to Three.js coords (+X=East, +Y=Up, -Z=North)
  const dir = new THREE.Vector3(
    Math.cos(alt) * Math.sin(az),
    Math.sin(alt),
    -Math.cos(alt) * Math.cos(az)
  ).normalize();

  return {
    direction: dir,
    altitudeDeg: (alt * 180) / Math.PI,
    azimuthDeg: ((az * 180) / Math.PI + 360) % 360,
  };
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uTime;
  uniform float uNightFactor;
  uniform float uSunsetFactor;
  uniform float uSeasonWinter;
  uniform float uClayMode;

  varying vec3 vWorldDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float up = max(dir.y, 0.0);
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);

    // Architectural Clay Model Studio Backdrop
    if (uClayMode > 0.5) {
      vec3 studioBottom = vec3(0.86, 0.88, 0.91);
      vec3 studioTop = vec3(0.73, 0.78, 0.85);
      vec3 col = mix(studioBottom, studioTop, pow(up, 0.65));
      gl_FragColor = vec4(col, 1.0);
      return;
    }

    // Day sky gradient (crisp Tokyo sky)
    vec3 dayZenith = mix(vec3(0.14, 0.37, 0.78), vec3(0.11, 0.28, 0.66), uSeasonWinter);
    vec3 dayHorizon = mix(vec3(0.68, 0.83, 0.96), vec3(0.78, 0.86, 0.94), uSeasonWinter);
    vec3 daySky = mix(dayHorizon, dayZenith, pow(up, 0.52));

    // Golden / Sunset gradient
    vec3 sunsetZenith = vec3(0.16, 0.21, 0.45);
    vec3 sunsetHorizon = vec3(0.98, 0.50, 0.24);
    vec3 sunsetMid = vec3(0.86, 0.36, 0.42);
    vec3 sunsetSky = mix(sunsetHorizon, sunsetMid, smoothstep(0.0, 0.22, up));
    sunsetSky = mix(sunsetSky, sunsetZenith, smoothstep(0.15, 0.72, up));

    // Night sky gradient
    vec3 nightZenith = vec3(0.015, 0.025, 0.065);
    vec3 nightHorizon = vec3(0.06, 0.09, 0.17);
    vec3 nightSky = mix(nightHorizon, nightZenith, pow(up, 0.45));

    // Combine regimes
    vec3 sky = mix(daySky, sunsetSky, uSunsetFactor);
    sky = mix(sky, nightSky, uNightFactor);

    // Mie forward scattering halo around sun
    float mieGlow = pow(sunDot, 7.0) * (1.0 - uNightFactor);
    float mieTight = pow(sunDot, 96.0) * (1.0 - uNightFactor);
    vec3 sunTint = mix(vec3(1.0, 0.95, 0.84), vec3(1.0, 0.55, 0.22), uSunsetFactor);
    sky += sunTint * (mieGlow * (0.28 + 0.48 * uSunsetFactor) + mieTight * 0.85);

    // Crisp sun disc
    float sunDisc = smoothstep(0.9991, 0.9996, sunDot) * smoothstep(-0.02, 0.04, uSunDir.y);
    sky += vec3(1.8, 1.55, 1.2) * sunDisc * (1.0 - uNightFactor);

    // Procedural high-altitude clouds
    if (dir.y > 0.03) {
      vec2 cloudUV = dir.xz / (dir.y + 0.16) * 1.45 + vec2(uTime * 0.0045, uTime * 0.002);
      float c1 = fbm(cloudUV);
      float c2 = fbm(cloudUV * 2.1 - vec2(uTime * 0.003, 0.0));
      float cloudMask = smoothstep(0.47, 0.78, c1 * 0.72 + c2 * 0.28);
      cloudMask *= smoothstep(0.03, 0.24, dir.y) * (1.0 - smoothstep(0.75, 0.99, dir.y) * 0.35);

      vec3 cloudDay = vec3(0.98, 0.99, 1.0);
      vec3 cloudSunset = mix(vec3(0.98, 0.62, 0.40), vec3(1.0, 0.85, 0.65), pow(sunDot, 2.0));
      vec3 cloudNight = vec3(0.08, 0.11, 0.19);
      vec3 cloudColor = mix(cloudDay, cloudSunset, uSunsetFactor);
      cloudColor = mix(cloudColor, cloudNight, uNightFactor);

      sky = mix(sky, cloudColor, cloudMask * mix(0.62, 0.25, uNightFactor));
    }

    // Night stars + subtle Milky Way + Tokyo urban horizon glow
    if (uNightFactor > 0.05 && dir.y > 0.02) {
      vec2 starGrid = floor(dir.xz / (dir.y + 0.35) * 260.0);
      float starRand = hash(starGrid);
      if (starRand > 0.992) {
        float twinkle = 0.65 + 0.35 * sin(uTime * 2.5 + starRand * 100.0);
        float starBright = smoothstep(0.992, 0.9995, starRand) * twinkle;
        sky += vec3(0.85, 0.91, 1.0) * starBright * uNightFactor * smoothstep(0.05, 0.35, dir.y) * 1.2;
      }
      // Subtle Tokyo city glow toward NE/E (Shibuya / Shinagawa / central Tokyo)
      float cityDir = max(dot(normalize(vec2(dir.x, -dir.z)), normalize(vec2(0.7, 0.7))), 0.0);
      float horizonGlow = exp(-dir.y * 8.0) * (0.45 + 0.55 * pow(cityDir, 2.0));
      sky += vec3(0.24, 0.18, 0.14) * horizonGlow * uNightFactor * 0.65;
    }

    // Ground hemisphere fade
    if (dir.y < 0.0) {
      vec3 lowerColor = mix(vec3(0.22, 0.27, 0.33), vec3(0.03, 0.04, 0.07), uNightFactor);
      sky = mix(sky, lowerColor, smoothstep(0.0, -0.18, dir.y));
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export function createAtmosphericSky(scene) {
  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.5).normalize() },
    uTime: { value: 0 },
    uNightFactor: { value: 0 },
    uSunsetFactor: { value: 0 },
    uSeasonWinter: { value: 0 },
    uClayMode: { value: 0 },
  };

  const skyGeo = new THREE.SphereGeometry(2200, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  skyMesh.renderOrder = -10;
  scene.add(skyMesh);

  // Main directional Sun Light with crisp shadows covering the full campus
  const sunLight = new THREE.DirectionalLight(0xfff6e8, 2.8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 40;
  sunLight.shadow.camera.far = 1400;
  const shadowExtent = 460;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent;
  sunLight.shadow.camera.bottom = -shadowExtent;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.06;
  scene.add(sunLight);
  scene.add(sunLight.target);
  sunLight.target.position.set(-20, 12, -20);

  // Subtle moonlight / bounce fill light for night readability
  const moonLight = new THREE.DirectionalLight(0x88b4ff, 0.35);
  moonLight.position.set(-280, 320, -240);
  scene.add(moonLight);

  // Hemisphere ambient sky/ground fill
  const hemiLight = new THREE.HemisphereLight(0xaad4ff, 0x4b5c49, 0.85);
  scene.add(hemiLight);

  // Fog
  const fog = new THREE.FogExp2(0xc4d9ee, 0.00048);
  scene.fog = fog;

  function update(hour, season, elapsedSec, clayMode = false) {
    uniforms.uTime.value = elapsedSec;
    uniforms.uClayMode.value = clayMode ? 1.0 : 0.0;
    uniforms.uSeasonWinter.value = season === 'winter' ? 1.0 : 0.0;

    const solar = computeSolarPosition(hour, season);
    uniforms.uSunDir.value.copy(solar.direction);

    const alt = solar.altitudeDeg;
    const nightFactor = 1.0 - THREE.MathUtils.smoothstep(alt, -7.0, 7.0);
    const sunsetPeak =
      THREE.MathUtils.smoothstep(alt, -6.0, 4.0) *
      (1.0 - THREE.MathUtils.smoothstep(alt, 8.0, 26.0));

    uniforms.uNightFactor.value = nightFactor;
    uniforms.uSunsetFactor.value = sunsetPeak;

    // Position sun light along astronomical vector
    const sunDist = 620;
    const clampedY = Math.max(0.14, solar.direction.y);
    sunLight.position.set(
      solar.direction.x * sunDist - 20,
      clampedY * sunDist,
      solar.direction.z * sunDist - 20
    );

    if (clayMode) {
      sunLight.color.setHex(0xffffff);
      sunLight.intensity = 2.15;
      moonLight.intensity = 0.2;
      hemiLight.color.setHex(0xf4f7fb);
      hemiLight.groundColor.setHex(0xc8cfd8);
      hemiLight.intensity = 0.95;
      fog.color.setHex(0xdbe3ec);
      fog.density = 0.00038;
      return { solar, nightFactor: 0, sunsetFactor: 0 };
    }

    // Dynamic sun color temperature
    const dayCol = new THREE.Color(0xfff7ea);
    const goldenCol = new THREE.Color(0xff9248);
    const nightCol = new THREE.Color(0x3a5c9e);
    const activeSunCol = dayCol.clone().lerp(goldenCol, sunsetPeak).lerp(nightCol, nightFactor);

    sunLight.color.copy(activeSunCol);
    sunLight.intensity = THREE.MathUtils.lerp(2.9, 0.18, nightFactor) * (1.0 - sunsetPeak * 0.22);

    moonLight.intensity = THREE.MathUtils.lerp(0.12, 0.72, nightFactor);

    // Hemisphere ambient
    const hemiSkyDay = new THREE.Color(season === 'winter' ? 0xc8dff5 : 0xaad4ff);
    const hemiSkySunset = new THREE.Color(0xdc8878);
    const hemiSkyNight = new THREE.Color(0x1b2b4d);
    hemiLight.color.copy(hemiSkyDay).lerp(hemiSkySunset, sunsetPeak).lerp(hemiSkyNight, nightFactor);

    const hemiGndDay = new THREE.Color(season === 'winter' ? 0x8f9aa4 : 0x4e5c4a);
    const hemiGndNight = new THREE.Color(0x0c1322);
    hemiLight.groundColor.copy(hemiGndDay).lerp(hemiGndNight, nightFactor);
    hemiLight.intensity = THREE.MathUtils.lerp(0.88, 0.34, nightFactor);

    // Atmospheric Fog matching horizon
    const fogDay = new THREE.Color(season === 'spring' ? 0xd2e1f2 : season === 'winter' ? 0xdbe6f2 : 0xc6dcf2);
    const fogSunset = new THREE.Color(0xd88868);
    const fogNight = new THREE.Color(0x0b1324);
    fog.color.copy(fogDay).lerp(fogSunset, sunsetPeak).lerp(fogNight, nightFactor);
    fog.density = THREE.MathUtils.lerp(0.00046, 0.00062, nightFactor);

    return { solar, nightFactor, sunsetFactor: sunsetPeak };
  }

  return {
    mesh: skyMesh,
    sunLight,
    moonLight,
    hemiLight,
    uniforms,
    update,
  };
}
