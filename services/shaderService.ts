
export const VERTEX_SHADER = `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

export const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform vec2 resolution;
  uniform vec3 lightPos;
  uniform float ambientIntensity;
  uniform float shadowIntensity;
  
  // 球体结构体
  struct Sphere {
    vec3 center;
    float radius;
    vec3 color;
    float reflectivity;
  };

  const int NUM_SPHERES = 3;
  uniform vec3 sphereCenters[NUM_SPHERES];
  uniform float sphereRadii[NUM_SPHERES];
  uniform vec3 sphereColors[NUM_SPHERES];
  uniform float sphereReflectivities[NUM_SPHERES];

  struct Ray {
    vec3 origin;
    vec3 direction;
  };

  struct HitInfo {
    bool hit;
    float t;
    vec3 point;
    vec3 normal;
    vec3 color;
    float reflectivity;
  };

  // 球体相交检测
  HitInfo intersectSphere(Ray ray, Sphere sphere) {
    vec3 oc = ray.origin - sphere.center;
    float a = dot(ray.direction, ray.direction);
    float b = 2.0 * dot(oc, ray.direction);
    float c = dot(oc, oc) - sphere.radius * sphere.radius;
    float discriminant = b * b - 4.0 * a * c;

    HitInfo info;
    info.hit = false;

    if (discriminant > 0.0) {
      float t = (-b - sqrt(discriminant)) / (2.0 * a);
      if (t > 0.001) {
        info.hit = true;
        info.t = t;
        info.point = ray.origin + t * ray.direction;
        info.normal = normalize(info.point - sphere.center);
        info.color = sphere.color;
        info.reflectivity = sphere.reflectivity;
      }
    }
    return info;
  }

  // 平面相交检测 (地板)
  HitInfo intersectPlane(Ray ray) {
    HitInfo info;
    info.hit = false;
    float t = (-1.5 - ray.origin.y) / ray.direction.y;
    if (t > 0.001) {
      info.hit = true;
      info.t = t;
      info.point = ray.origin + t * ray.direction;
      info.normal = vec3(0.0, 1.0, 0.0);
      
      // 棋盘格纹理
      vec2 uv = info.point.xz;
      float check = mod(floor(uv.x) + floor(uv.y), 2.0);
      info.color = mix(vec3(0.2), vec3(0.4), check);
      info.reflectivity = 0.2;
    }
    return info;
  }

  HitInfo getClosestHit(Ray ray) {
    HitInfo closest;
    closest.hit = false;
    closest.t = 1e20;

    // 检测三个球
    for (int i = 0; i < NUM_SPHERES; i++) {
      Sphere s;
      s.center = sphereCenters[i];
      s.radius = sphereRadii[i];
      s.color = sphereColors[i];
      s.reflectivity = sphereReflectivities[i];
      
      HitInfo info = intersectSphere(ray, s);
      if (info.hit && info.t < closest.t) {
        closest = info;
      }
    }

    // 检测地板
    HitInfo planeInfo = intersectPlane(ray);
    if (planeInfo.hit && planeInfo.t < closest.t) {
      closest = planeInfo;
    }

    return closest;
  }

  vec3 calculateColor(Ray ray) {
    vec3 finalColor = vec3(0.0);
    float multiplier = 1.0;

    // 只做两次反射以保证性能
    for (int bounce = 0; bounce < 3; bounce++) {
      HitInfo info = getClosestHit(ray);
      
      if (!info.hit) {
        // 背景色 (渐变蓝天)
        vec3 skyColor = mix(vec3(0.05, 0.05, 0.1), vec3(0.1, 0.15, 0.3), ray.direction.y * 0.5 + 0.5);
        finalColor += skyColor * multiplier;
        break;
      }

      vec3 lightDir = normalize(lightPos - info.point);
      
      // 阴影检测
      Ray shadowRay;
      shadowRay.origin = info.point + info.normal * 0.001;
      shadowRay.direction = lightDir;
      HitInfo shadowHit = getClosestHit(shadowRay);
      
      float shadow = 1.0;
      if (shadowHit.hit && shadowHit.t < length(lightPos - info.point)) {
        shadow = 1.0 - shadowIntensity;
      }

      // 漫反射 (Diffuse)
      float diffuse = max(dot(info.normal, lightDir), 0.0);
      vec3 diffuseColor = info.color * (diffuse * shadow + ambientIntensity);
      
      // 镜面反射 (Specular - Blinn-Phong)
      vec3 viewDir = -ray.direction;
      vec3 halfDir = normalize(lightDir + viewDir);
      float spec = pow(max(dot(info.normal, halfDir), 0.0), 32.0);
      vec3 specularColor = vec3(1.0) * spec * shadow * info.reflectivity;

      finalColor += (diffuseColor + specularColor) * multiplier * (1.0 - info.reflectivity);
      
      // 准备下一次反射
      multiplier *= info.reflectivity;
      ray.origin = info.point + info.normal * 0.001;
      ray.direction = reflect(ray.direction, info.normal);
      
      if (multiplier < 0.01) break;
    }

    return finalColor;
  }

  void main() {
    vec2 uv = (vUv * 2.0 - 1.0) * (resolution / min(resolution.x, resolution.y));
    
    Ray ray;
    ray.origin = vec3(0.0, 0.0, 2.0);
    ray.direction = normalize(vec3(uv, -1.5));

    vec3 color = calculateColor(ray);
    
    // Gamma 校正
    color = pow(color, vec3(1.0 / 2.2));
    gl_FragColor = vec4(color, 1.0);
  }
`;
