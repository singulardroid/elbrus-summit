import * as THREE from 'three';
import { CLOUD_GLSL, type SkyFx } from './celestial';

export const SKY = {
  zenith: new THREE.Color(0x3f78c0),
  horizon: new THREE.Color(0xc9d9e8),
  ground: new THREE.Color(0xb7c4cf),
};

/** Overcast and storm colours of the satellite look's daytime sky. */
const OVERCAST = new THREE.Color(0x9aa3ad);
const STORM = new THREE.Color(0x4f5660);

/**
 * Gradient sky dome that follows the camera (the satellite look). Its horizon colour matches the fog.
 * The weather shows on it as in the digital sky, but in daylight colours: a cloud layer drifting with
 * the wind, grey overcast, dark storms, lightning and haze (setSkyWeather).
 */
export function createSky(): THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      zenith: { value: SKY.zenith.clone() },
      horizon: { value: SKY.horizon.clone() },
      ground: { value: SKY.ground },
      cloudCover: { value: 0 }, cloudOffset: { value: new THREE.Vector2() }, cloudMorph: { value: 0 },
      storm: { value: 0 }, flash: { value: 0 }, haze: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww; // always at the far plane
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 zenith; uniform vec3 horizon; uniform vec3 ground;
      uniform float storm, flash, haze;
      varying vec3 vDir;
      ${CLOUD_GLSL}
      void main() {
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 c = y > 0.0
          ? mix(horizon, zenith, pow(smoothstep(0.0, 0.6, y), 0.7))
          : mix(horizon, ground, smoothstep(0.0, -0.2, y));
        if (y > 0.0) {
          float cd = cloudAt(d);
          // White tops, grey bellies where thick; darker in a storm.
          vec3 cc = mix(vec3(0.97, 0.97, 0.98), vec3(0.58, 0.61, 0.66), smoothstep(0.3, 1.0, cd) * 0.85);
          cc *= 1.0 - 0.55 * storm;
          c = mix(c, cc, cd * 0.95);
          c += vec3(0.8, 0.83, 1.0) * flash * (0.25 + 0.75 * cd);
          // Haze: the horizon first, the whole sky when it is thick.
          c = mix(c, horizon, haze * (1.0 - smoothstep(0.0, 0.5, y)) + haze * haze * 0.6 * smoothstep(0.0, 0.5, y));
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}

/**
 * The weather on the satellite sky; returns the horizon colour (for the fog, so the land fades into
 * the same grey). Overcast greys the blue, a storm darkens it.
 */
export function setSkyWeather(sky: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>, fx: SkyFx): THREE.Color {
  const u = sky.material.uniforms;
  const grey = Math.min(1, fx.cloud * 0.85 + fx.haze * 0.5);
  u.zenith.value.copy(SKY.zenith).lerp(OVERCAST, grey).lerp(STORM, fx.storm * 0.8);
  u.horizon.value.copy(SKY.horizon).lerp(OVERCAST, grey * 0.8).lerp(STORM, fx.storm * 0.6);
  u.cloudCover.value = fx.cloud;
  u.cloudOffset.value.copy(fx.cloudOffset);
  u.cloudMorph.value = fx.cloudMorph;
  u.storm.value = fx.storm;
  u.flash.value = fx.flash;
  u.haze.value = fx.haze;
  return u.horizon.value;
}
