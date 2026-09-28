import { FaceLandmarker } from '@mediapipe/tasks-vision';

export interface FaceLandmarkPoint {
  x: number;
  y: number;
  z?: number;
}

export interface MeshEdge {
  start: number;
  end: number;
}

export interface MeshTriangle {
  a: number;
  b: number;
  c: number;
}

const EDGE_KEY = (a: number, b: number) =>
  a < b ? `${a}-${b}` : `${b}-${a}`;

const EDGE_SET = new Set<string>();

const FIXED_EDGES: MeshEdge[] = [];

const addEdge = (start: number, end: number) => {
  if (start === end) {
    return;
  }

  const key = EDGE_KEY(start, end);

  if (EDGE_SET.has(key)) {
    return;
  }

  EDGE_SET.add(key);

  FIXED_EDGES.push({
    start,
    end,
  });
};

for (
  const connection of FaceLandmarker.FACE_LANDMARKS_TESSELATION
) {
  addEdge(
    connection.start,
    connection.end
  );
}

const IMPORTANT_EDGES: [number, number][] = [
  [33, 133],
  [33, 7],
  [7, 163],
  [163, 144],
  [144, 145],
  [145, 153],
  [153, 154],
  [154, 155],
  [155, 133],

  [263, 362],
  [263, 249],
  [249, 390],
  [390, 373],
  [373, 374],
  [374, 380],
  [380, 381],
  [381, 382],
  [382, 362],

  [70, 63],
  [63, 105],
  [105, 66],
  [66, 107],

  [300, 293],
  [293, 334],
  [334, 296],
  [296, 336],

  [168, 6],
  [6, 197],
  [197, 195],
  [195, 5],
  [5, 4],
  [4, 1],

  [1, 2],
  [2, 98],
  [98, 97],
  [97, 48],

  [1, 327],
  [327, 326],
  [326, 278],
  [278, 279],

  [61, 185],
  [185, 40],
  [40, 39],
  [39, 37],
  [37, 0],
  [0, 267],
  [267, 269],
  [269, 270],
  [270, 409],
  [409, 291],

  [61, 146],
  [146, 91],
  [91, 181],
  [181, 84],
  [84, 17],
  [17, 314],
  [314, 405],
  [405, 321],
  [321, 375],
  [375, 291],

  [234, 93],
  [93, 132],
  [132, 58],
  [58, 172],
  [172, 136],
  [136, 150],

  [454, 323],
  [323, 361],
  [361, 288],
  [288, 397],
  [397, 365],
  [365, 379],

  [10, 151],
  [151, 9],
  [9, 8],
  [8, 107],

  [10, 337],
  [337, 299],
  [299, 296],
  [296, 334],

  [33, 70],
  [133, 105],
  [263, 300],
  [362, 334],

  [33, 61],
  [133, 61],
  [263, 291],
  [362, 291],

  [234, 33],
  [454, 263],

  [172, 61],
  [397, 291],

  [10, 70],
  [10, 300],
];

for (const [start, end] of IMPORTANT_EDGES) {
  addEdge(start, end);
}

export const createTargetFaceMesh = (
  points: FaceLandmarkPoint[]
) => {
  if (!points || points.length === 0) {
    return {
      edges: [],
      triangles: [] as MeshTriangle[],
      landmarkIndices: [],
    };
  }

  return {
    edges: FIXED_EDGES,
    triangles: [] as MeshTriangle[],
    landmarkIndices: points.map(
      (_, index) => index
    ),
  };
};

export const getFaceCenter = (
  points: FaceLandmarkPoint[]
) => {
  if (!points.length) {
    return {
      x: 0,
      y: 0,
    };
  }

  let x = 0;
  let y = 0;

  for (const point of points) {
    x += point.x;
    y += point.y;
  }

  return {
    x: x / points.length,
    y: y / points.length,
  };
};

export const getFaceWidth = (
  points: FaceLandmarkPoint[]
) => {
  if (!points.length) {
    return 1;
  }

  let minX = Infinity;
  let maxX = -Infinity;

  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
  }

  return Math.max(
    maxX - minX,
    1
  );
};

export const getFaceHeight = (
  points: FaceLandmarkPoint[]
) => {
  if (!points.length) {
    return 1;
  }

  let minY = Infinity;
  let maxY = -Infinity;

  for (const point of points) {
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }

  return Math.max(
    maxY - minY,
    1
  );
};