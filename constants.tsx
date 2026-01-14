
import { SceneConfig } from './types';

export const INITIAL_SCENE: SceneConfig = {
  lightPosition: { x: 2.0, y: 4.0, z: 2.0 },
  lightColor: { x: 1.0, y: 1.0, z: 1.0 },
  ambientIntensity: 0.1,
  shadowIntensity: 0.8,
  spheres: [
    {
      id: 'sphere1',
      center: { x: 0, y: 0, z: -5 },
      radius: 1.2,
      color: { x: 0.8, y: 0.1, z: 0.1 },
      reflectivity: 0.5
    },
    {
      id: 'sphere2',
      center: { x: 2.2, y: -0.5, z: -4 },
      radius: 0.7,
      color: { x: 0.1, y: 0.8, z: 0.1 },
      reflectivity: 0.3
    },
    {
      id: 'sphere3',
      center: { x: -2.0, y: -0.2, z: -4.5 },
      radius: 1.0,
      color: { x: 0.1, y: 0.1, z: 0.8 },
      reflectivity: 0.8
    }
  ]
};
