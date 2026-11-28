export interface MapWaypoint {
  id: string;
  label: string;
  floor: number;
  svgX: number;
  svgY: number;
  nearestCorridorNodeId: string;
}

interface GraphNode {
  id: string;
  floor: number;
  svgX: number;
  svgY: number;
  isStair?: boolean;
  stairName?: string;
}

interface GraphEdge {
  from: string;
  to: string;
  cost: number;
  isFloorChange?: boolean;
}

// 廊下・階段の接続ノード（1F〜5F）
const NODES: GraphNode[] = [
  // 1F 廊下・階段
  { id: '1f-gym-corr', floor: 1, svgX: 167, svgY: 176 },
  { id: '1f-west-stair', floor: 1, svgX: 319, svgY: 176, isStair: true, stairName: '西階段' },
  { id: '1f-center', floor: 1, svgX: 530, svgY: 176 },
  { id: '1f-east-stair', floor: 1, svgX: 744, svgY: 176, isStair: true, stairName: '東階段' },
  { id: '1f-west-south', floor: 1, svgX: 319, svgY: 395 },
  { id: '1f-east-south', floor: 1, svgX: 744, svgY: 395 },
  { id: '1f-east-bottom', floor: 1, svgX: 744, svgY: 530 },

  // 2F 廊下・階段
  { id: '2f-west-end', floor: 2, svgX: 252, svgY: 176 },
  { id: '2f-west-stair', floor: 2, svgX: 321, svgY: 176, isStair: true, stairName: '西階段' },
  { id: '2f-center', floor: 2, svgX: 520, svgY: 176 },
  { id: '2f-east-stair', floor: 2, svgX: 719, svgY: 176, isStair: true, stairName: '東階段' },
  { id: '2f-east-end', floor: 2, svgX: 787, svgY: 176 },
  { id: '2f-west-south', floor: 2, svgX: 321, svgY: 380 },
  { id: '2f-east-south', floor: 2, svgX: 719, svgY: 380 },

  // 3F 廊下・階段（中央横廊下含む）
  { id: '3f-west-end', floor: 3, svgX: 235, svgY: 176 },
  { id: '3f-west-stair', floor: 3, svgX: 311, svgY: 176, isStair: true, stairName: '西階段' },
  { id: '3f-center-top', floor: 3, svgX: 520, svgY: 176 },
  { id: '3f-east-stair', floor: 3, svgX: 729, svgY: 176, isStair: true, stairName: '東階段' },
  { id: '3f-east-end', floor: 3, svgX: 805, svgY: 176 },
  { id: '3f-west-mid', floor: 3, svgX: 311, svgY: 315 },
  { id: '3f-east-mid', floor: 3, svgX: 729, svgY: 315 },
  { id: '3f-west-low', floor: 3, svgX: 311, svgY: 443 },
  { id: '3f-center-low', floor: 3, svgX: 520, svgY: 443 },
  { id: '3f-east-low', floor: 3, svgX: 729, svgY: 443 },

  // 4F 廊下・階段
  { id: '4f-west-end', floor: 4, svgX: 235, svgY: 176 },
  { id: '4f-west-stair', floor: 4, svgX: 311, svgY: 176, isStair: true, stairName: '西階段' },
  { id: '4f-center', floor: 4, svgX: 520, svgY: 176 },
  { id: '4f-east-stair', floor: 4, svgX: 729, svgY: 176, isStair: true, stairName: '東階段' },
  { id: '4f-east-end', floor: 4, svgX: 805, svgY: 176 },

  // 5F 廊下・階段
  { id: '5f-west-end', floor: 5, svgX: 235, svgY: 176 },
  { id: '5f-west-stair', floor: 5, svgX: 311, svgY: 176, isStair: true, stairName: '西階段' },
  { id: '5f-center', floor: 5, svgX: 520, svgY: 176 },
  { id: '5f-east-stair', floor: 5, svgX: 729, svgY: 176, isStair: true, stairName: '東階段' },
  { id: '5f-east-end', floor: 5, svgX: 805, svgY: 176 }
];

const EDGES: GraphEdge[] = [
  // 1F
  { from: '1f-gym-corr', to: '1f-west-stair', cost: 150 },
  { from: '1f-west-stair', to: '1f-center', cost: 210 },
  { from: '1f-center', to: '1f-east-stair', cost: 210 },
  { from: '1f-west-stair', to: '1f-west-south', cost: 220 },
  { from: '1f-east-stair', to: '1f-east-south', cost: 220 },
  { from: '1f-east-south', to: '1f-east-bottom', cost: 135 },

  // 2F
  { from: '2f-west-end', to: '2f-west-stair', cost: 70 },
  { from: '2f-west-stair', to: '2f-center', cost: 200 },
  { from: '2f-center', to: '2f-east-stair', cost: 200 },
  { from: '2f-east-stair', to: '2f-east-end', cost: 70 },
  { from: '2f-west-stair', to: '2f-west-south', cost: 200 },
  { from: '2f-east-stair', to: '2f-east-south', cost: 200 },

  // 3F
  { from: '3f-west-end', to: '3f-west-stair', cost: 75 },
  { from: '3f-west-stair', to: '3f-center-top', cost: 210 },
  { from: '3f-center-top', to: '3f-east-stair', cost: 210 },
  { from: '3f-east-stair', to: '3f-east-end', cost: 75 },
  { from: '3f-west-stair', to: '3f-west-mid', cost: 140 },
  { from: '3f-west-mid', to: '3f-west-low', cost: 130 },
  { from: '3f-east-stair', to: '3f-east-mid', cost: 140 },
  { from: '3f-east-mid', to: '3f-east-low', cost: 130 },
  { from: '3f-west-low', to: '3f-center-low', cost: 210 },
  { from: '3f-center-low', to: '3f-east-low', cost: 210 },

  // 4F
  { from: '4f-west-end', to: '4f-west-stair', cost: 75 },
  { from: '4f-west-stair', to: '4f-center', cost: 210 },
  { from: '4f-center', to: '4f-east-stair', cost: 210 },
  { from: '4f-east-stair', to: '4f-east-end', cost: 75 },

  // 5F
  { from: '5f-west-end', to: '5f-west-stair', cost: 75 },
  { from: '5f-west-stair', to: '5f-center', cost: 210 },
  { from: '5f-center', to: '5f-east-stair', cost: 210 },
  { from: '5f-east-stair', to: '5f-east-end', cost: 75 },

  // 階段による階移動（西階段・東階段）
  { from: '1f-west-stair', to: '2f-west-stair', cost: 180, isFloorChange: true },
  { from: '2f-west-stair', to: '3f-west-stair', cost: 180, isFloorChange: true },
  { from: '3f-west-stair', to: '4f-west-stair', cost: 180, isFloorChange: true },
  { from: '4f-west-stair', to: '5f-west-stair', cost: 180, isFloorChange: true },

  { from: '1f-east-stair', to: '2f-east-stair', cost: 180, isFloorChange: true },
  { from: '2f-east-stair', to: '3f-east-stair', cost: 180, isFloorChange: true },
  { from: '3f-east-stair', to: '4f-east-stair', cost: 180, isFloorChange: true },
  { from: '4f-east-stair', to: '5f-east-stair', cost: 180, isFloorChange: true }
];

// 任意のフロア・SVG座標から最も近い廊下ノードIDを返す
export const findNearestCorridorNode = (floor: number, svgX: number, svgY: number): string => {
  const floorNodes = NODES.filter((n) => n.floor === floor);
  let best = floorNodes[0];
  let bestDist = Infinity;
  for (const node of floorNodes) {
    const d = Math.hypot(node.svgX - svgX, node.svgY - svgY);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best ? best.id : `${floor}f-center`;
};

export interface RouteResult {
  pointsByFloor: Record<number, { x: number; y: number }[]>;
  steps: string[];
  fromFloor: number;
  toFloor: number;
  stairUsed: string | null;
}

// 出発地点と目的地点から最短ルートを計算
export const computeCampusRoute = (
  start: { label: string; floor: number; svgX: number; svgY: number },
  goal: { label: string; floor: number; svgX: number; svgY: number }
): RouteResult => {
  const startNodeId = findNearestCorridorNode(start.floor, start.svgX, start.svgY);
  const goalNodeId = findNearestCorridorNode(goal.floor, goal.svgX, goal.svgY);

  // ダイクストラ法
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set<string>(NODES.map((n) => n.id));

  for (const n of NODES) {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  }
  dist[startNodeId] = 0;

  while (unvisited.size > 0) {
    let currId: string | null = null;
    let minVal = Infinity;
    for (const id of unvisited) {
      if (dist[id] < minVal) {
        minVal = dist[id];
        currId = id;
      }
    }
    if (!currId || currId === goalNodeId) break;
    unvisited.delete(currId);

    for (const edge of EDGES) {
      const neighbor =
        edge.from === currId ? edge.to : edge.to === currId ? edge.from : null;
      if (!neighbor || !unvisited.has(neighbor)) continue;
      const alt = dist[currId] + edge.cost;
      if (alt < dist[neighbor]) {
        dist[neighbor] = alt;
        prev[neighbor] = currId;
      }
    }
  }

  // 経路復元
  const pathNodes: GraphNode[] = [];
  let trace: string | null = goalNodeId;
  while (trace) {
    const node = NODES.find((n) => n.id === trace);
    if (node) pathNodes.unshift(node);
    trace = prev[trace];
  }

  // フロアごとのポリライン座標リストを構築
  const pointsByFloor: Record<number, { x: number; y: number }[]> = {};
  for (const node of pathNodes) {
    if (!pointsByFloor[node.floor]) pointsByFloor[node.floor] = [];
    pointsByFloor[node.floor].push({ x: node.svgX, y: node.svgY });
  }

  // 出発地点と目的地点そのものの座標を始点・終点に接続
  if (!pointsByFloor[start.floor]) pointsByFloor[start.floor] = [];
  pointsByFloor[start.floor].unshift({ x: start.svgX, y: start.svgY });

  if (!pointsByFloor[goal.floor]) pointsByFloor[goal.floor] = [];
  pointsByFloor[goal.floor].push({ x: goal.svgX, y: goal.svgY });

  // ステップ案内テキストの生成
  let stairUsed: string | null = null;
  for (let i = 0; i < pathNodes.length - 1; i++) {
    if (pathNodes[i].floor !== pathNodes[i + 1].floor) {
      stairUsed = pathNodes[i].stairName || '階段';
      break;
    }
  }

  const steps: string[] = [];
  if (start.floor === goal.floor) {
    steps.push(`${start.floor}Fの廊下を通って「${goal.label}」へ進みます`);
  } else {
    const dir = goal.floor > start.floor ? '上がる' : '下りる';
    steps.push(`① ${start.floor}Fの${stairUsed}まで進み、${goal.floor}Fへ${dir}`);
    steps.push(`② ${goal.floor}Fに着いたら廊下を通って「${goal.label}」へ`);
  }

  return {
    pointsByFloor,
    steps,
    fromFloor: start.floor,
    toFloor: goal.floor,
    stairUsed
  };
};
