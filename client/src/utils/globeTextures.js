import * as THREE from 'three';

/**
 * Convert geographic coordinates (latitude, longitude in degrees)
 * to 3D Cartesian coordinates matching Three.js SphereGeometry UV mapping.
 */
export function latLonToVector3(lat, lon, radius = 2) {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;

  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

// Detailed world continent & major island polygons ([lon, lat])
export const CONTINENT_POLYGONS = [
  // North America
  [
    [-168, 66], [-160, 71], [-140, 70], [-125, 71], [-110, 74], [-95, 74],
    [-82, 70], [-65, 64], [-55, 52], [-60, 46], [-70, 42], [-76, 35],
    [-81, 25], [-83, 29], [-90, 29], [-97, 26], [-96, 19], [-88, 21],
    [-84, 10], [-78, 8], [-82, 8], [-88, 13], [-95, 16], [-105, 20],
    [-112, 24], [-117, 32], [-124, 40], [-125, 49], [-136, 58], [-150, 60],
    [-162, 55], [-166, 60],
  ],
  // Cuba / Caribbean
  [[-84, 22], [-75, 20], [-74, 21], [-80, 23]],
  // Greenland
  [
    [-52, 60], [-42, 60], [-32, 68], [-20, 75], [-22, 82], [-45, 83],
    [-65, 78], [-58, 70],
  ],
  // Iceland
  [[-24, 64], [-14, 64], [-14, 66.5], [-24, 66]],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-40, -22], [-48, -28], [-54, -34], [-62, -40], [-67, -50], [-68, -55],
    [-74, -52], [-74, -42], [-71, -30], [-70, -18], [-77, -12], [-81, -5],
    [-78, 2],
  ],
  // Europe (continental + Iberia + Italy + Scandinavia)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [8, 58],
    [5, 61], [12, 66], [20, 70], [30, 71], [40, 67], [55, 68], [60, 60],
    [45, 50], [38, 45], [29, 41], [24, 38], [20, 39], [16, 38], [13, 41],
    [14, 45], [9, 44], [3, 43], [-5, 36],
  ],
  // UK & Ireland
  [[-6, 50], [1, 51], [2, 53], [-2, 58], [-6, 57], [-5, 53]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
  // Africa
  [
    [-6, 36], [10, 37], [12, 33], [25, 32], [32, 31], [35, 26], [42, 12],
    [51, 12], [48, 4], [41, -2], [40, -11], [35, -20], [32, -28], [25, -34],
    [18, -35], [15, -26], [12, -16], [12, -6], [9, 4], [3, 6], [-8, 5],
    [-16, 12], [-17, 15], [-16, 22], [-12, 28],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  // Asia (Arabian Peninsula, Indian Peninsula, SE Asia, China, Siberia)
  [
    [29, 41], [36, 37], [35, 31], [43, 13], [52, 15], [60, 22], [56, 26],
    [50, 29], [58, 25], [67, 24], [70, 22], [72, 19], [74, 14], [77.5, 8.1],
    [80.3, 13.1], [84, 18], [89, 22], [92, 21], [96, 16], [100, 13], [103, 2],
    [104, 10], [109, 13], [108, 21], [116, 23], [121, 25], [122, 31], [119, 36],
    [122, 39], [126, 38], [129, 35], [130, 41], [140, 48], [142, 55], [156, 52],
    [162, 60], [178, 66], [170, 70], [140, 73], [105, 77], [75, 73], [60, 69],
    [58, 56], [48, 46], [38, 45],
  ],
  // Sri Lanka
  [[80, 9.5], [81.8, 8], [81.2, 6], [79.8, 7]],
  // Japan
  [[130, 32], [133, 34], [137, 35], [141, 38], [145, 44], [141, 45], [139, 40], [135, 36]],
  // Sumatra & Java & Borneo
  [[95, 5], [105, -5], [106, -7], [114, -8], [104, -2], [98, 2]],
  [[109, 1], [117, 6], [118, 1], [115, -3], [110, -3]],
  // Australia
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [141, -17], [142, -11],
    [146, -18], [153, -26], [150, -37], [142, -38], [135, -35], [128, -32],
    [118, -35], [115, -34], [113, -26],
  ],
  // New Zealand
  [[167, -46], [173, -41], [178, -37], [174, -35], [170, -42]],
  // Antarctica rim
  [
    [-180, -72], [-120, -74], [-60, -64], [0, -70], [60, -68], [120, -67],
    [180, -72], [180, -88], [-180, -88],
  ],
];

/**
 * Ray-casting point-in-polygon check in [lon, lat] space.
 */
function pointInPolygon(lon, lat, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];

    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lon, lat) {
  for (const poly of CONTINENT_POLYGONS) {
    if (pointInPolygon(lon, lat, poly)) return true;
  }
  return false;
}

/**
 * Generates 3D dotted-matrix landmass points (like a halftone globe)
 * with Black/Burgundy/White coloring.
 */
export function buildDottedLandGeometry(radius = 2.008) {
  const positions = [];
  const colors = [];

  const colorBurgundy = new THREE.Color('#B8143B');
  const colorBrightRose = new THREE.Color('#F4B8C4');
  const colorWhite = new THREE.Color('#FFFFFF');

  const latStep = 2.3;

  for (let lat = -84; lat <= 84; lat += latStep) {
    const cosLat = Math.max(0.22, Math.cos((lat * Math.PI) / 180));
    const lonStep = latStep / cosLat;

    for (let lon = -180; lon < 180; lon += lonStep) {
      if (isLand(lon, lat)) {
        const v = latLonToVector3(lat, lon, radius);
        positions.push(v.x, v.y, v.z);

        // Subtle shimmer mix: mostly crisp white/rose with rich burgundy variation
        const hash = Math.abs(Math.sin(lat * 12.9898 + lon * 78.233));
        let c;
        if (hash > 0.72) {
          c = colorWhite;
        } else if (hash > 0.35) {
          c = colorBrightRose;
        } else {
          c = colorBurgundy;
        }
        colors.push(c.r, c.g, c.b);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

/**
 * Generates crisp circular sprite texture for glowing 3D dots.
 */
export function createDotSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.9)');
  grad.addColorStop(0.8, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Generates 3D lat/lon graticule line segments on the sphere.
 */
export function buildGraticuleGeometry(radius = 2.004) {
  const points = [];

  // Parallels every 15 deg
  for (let lat = -75; lat <= 75; lat += 15) {
    for (let lon = -180; lon < 180; lon += 6) {
      const a = latLonToVector3(lat, lon, radius);
      const b = latLonToVector3(lat, lon + 6, radius);
      points.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }

  // Meridians every 15 deg
  for (let lon = -180; lon < 180; lon += 15) {
    for (let lat = -84; lat < 84; lat += 6) {
      const a = latLonToVector3(lat, lon, radius);
      const b = latLonToVector3(lat + 6, lon, radius);
      points.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  return geometry;
}

/**
 * Generates crisp 3D coastline outline segments for every continent polygon.
 */
export function buildCoastlineGeometry(radius = 2.012) {
  const points = [];

  for (const poly of CONTINENT_POLYGONS) {
    for (let i = 0; i < poly.length; i++) {
      const [lonA, latA] = poly[i];
      const [lonB, latB] = poly[(i + 1) % poly.length];

      // Subdivide long segments slightly so lines hug the sphere cleanly
      const steps = Math.max(
        1,
        Math.ceil(Math.hypot(lonB - lonA, latB - latA) / 4)
      );
      for (let s = 0; s < steps; s++) {
        const t1 = s / steps;
        const t2 = (s + 1) / steps;
        const a = latLonToVector3(
          latA + (latB - latA) * t1,
          lonA + (lonB - lonA) * t1,
          radius
        );
        const b = latLonToVector3(
          latA + (latB - latA) * t2,
          lonA + (lonB - lonA) * t2,
          radius
        );
        points.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  return geometry;
}
