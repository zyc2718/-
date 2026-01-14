
export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface Sphere {
  id: string;
  center: Vector3;
  radius: number;
  color: Vector3;
  reflectivity: number;
}

export interface SceneConfig {
  lightPosition: Vector3;
  lightColor: Vector3;
  ambientIntensity: number;
  shadowIntensity: number;
  spheres: Sphere[];
}
