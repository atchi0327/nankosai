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
  isOutdoor?: boolean;
  stairName?: string;
}

interface GraphEdge {
  from: string;
  to: string;
  cost: number;
}

const ROUTING_NODES: GraphNode[] = [
  // 1F 屋外（ドーム下・体育館側）
  { id: '1f-outdoor-gym', floor: 1, svgX: 195, svgY: 360, isOutdoor: true },
  { id: '1f-outdoor-dome', floor: 1, svgX: 530, svgY: 280, isOutdoor: true },

  // 1F 生徒玄関（唯一の屋内・屋外接続ゲート）
  { id: '1f-entrance', floor: 1, svgX: 530, svgY: 220 },

  // 1F 校舎内廊下
  { id: '1f-west-corr', floor: 1, svgX: 319, svgY: 176 },
  { id: '1f-west-stair', floor: 1, svgX: 319, svgY: 210, stairName: '西階段' },
  { id: '1f-center', floor: 1, svgX: 530, svgY: 176 },
  { id: '1f-east-corr', floor: 1, svgX: 744, svgY: 176 },
  { id: '1f-east-stair', floor: 1, svgX: 744, svgY: 210, stairName: '東階段' },
  { id: '1f-west-south', floor: 1, svgX: 319, svgY: 395 },
  { id: '1f-east-south', floor: 1, svgX: 744, svgY: 395 },
  { id: '1f-east-bottom', floor: 1, svgX: 744, svgY: 530 },

  // 2F 廊下・階段
  { id: '2f-west-end', floor: 2, svgX: 252, svgY: 176 },
  { id: '2f-west-corr', floor: 2, svgX: 321, svgY: 176 },
  { id: '2f-west-stair', floor: 2, svgX: 321, svgY: 210, stairName: '西階段' },
  { id: '2f-center', floor: 2, svgX: 520, svgY: 176 },
  { id: '2f-east-corr', floor: 2, svgX: 719, svgY: 176 },
  { id: '2f-east-stair', floor: 2, svgX: 719, svgY: 210, stairName: '東階段' },
  { id: '2f-east-end', floor: 2, svgX: 787, svgY: 176 },
  { id: '2f-west-south', floor: 2, svgX: 321, svgY: 380 },
  { id: '2f-east-south', floor: 2, svgX: 719, svgY: 380 },

  // 3F 廊下・階段（中央横廊下含む）
  { id: '3f-west-end', floor: 3, svgX: 235, svgY: 176 },
  { id: '3f-west-corr', floor: 3, svgX: 311, svgY: 176 },
  { id: '3f-west-stair', floor: 3, svgX: 311, svgY: 210, stairName: '西階段' },
  { id: '3f-center-top', floor: 3, svgX: 520, svgY: 176 },
  { id: '3f-east-corr', floor: 3, svgX: 729, svgY: 176 },
  { id: '3f-east-stair', floor: 3, svgX: 729, svgY: 210, stairName: '東階段' },
  { id: '3f-east-end', floor: 3, svgX: 805, svgY: 176 },
  { id: '3f-west-mid', floor: 3, svgX: 311, svgY: 315 },
  { id: '3f-east-mid', floor: 3, svgX: 729, svgY: 315 },
  { id: '3f-west-low', floor: 3, svgX: 311, svgY: 443 },
  { id: '3f-center-low', floor: 3, svgX: 520, svgY: 443 },
  { id: '3f-east-low', floor: 3, svgX: 729, svgY: 443 },

  // 4F 廊下・階段
  { id: '4f-west-end', floor: 4, svgX: 235, svgY: 176 },
  { id: '4f-west-corr', floor: 4, svgX: 311, svgY: 176 },
  { id: '4f-west-stair', floor: 4, svgX: 311, svgY: 210, stairName: '西階段' },
  { id: '4f-center', floor: 4, svgX: 520, svgY: 176 },
  { id: '4f-east-corr', floor: 4, svgX: 729, svgY: 176 },
  { id: '4f-east-stair', floor: 4, svgX: 729, svgY: 210, stairName: '東階段' },
  { id: '4f-east-end', floor: 4, svgX: 805, svgY: 176 },

  // 5F 廊下・階段
  { id: '5f-west-end', floor: 5, svgX: 235, svgY: 176 },
  { id: '5f-west-corr', floor: 5, svgX: 311, svgY: 176 },
  { id: '5f-west-stair', floor: 5, svgX: 311, svgY: 210, stairName: '西階段' },
  { id: '5f-center', floor: 5, svgX: 520, svgY: 176 },
  { id: '5f-east-corr', floor: 5, svgX: 729, svgY: 176 },
  { id: '5f-east-stair', floor: 5, svgX: 729, svgY: 210, stairName: '東階段' },
  { id: '5f-east-end', floor: 5, svgX: 805, svgY: 176 }
];

const ROUTING_EDGES: GraphEdge[] = [
  // 屋外エリア同士の移動 & 生徒玄関への接続（生徒玄関のみが校舎内へ繋がる）
  { from: '1f-outdoor-gym', to: '1f-outdoor-dome', cost: 280 },
  { from: '1f-outdoor-dome', to: '1f-entrance', cost: 60 },
  { from: '1f-entrance', to: '1f-center', cost: 45 },

  // 1F 校舎内廊下
  { from: '1f-west-corr', to: '1f-center', cost: 210 },
  { from: '1f-center', to: '1f-east-corr', cost: 210 },
  { from: '1f-west-corr', to: '1f-west-stair', cost: 35 },
  { from: '1f-west-stair', to: '1f-west-south', cost: 185 },
  { from: '1f-east-corr', to: '1f-east-stair', cost: 35 },
  { from: '1f-east-stair', to: '1f-east-south', cost: 185 },
  { from: '1f-east-south', to: '1f-east-bottom', cost: 135 },

  // 2F
  { from: '2f-west-end', to: '2f-west-corr', cost: 70 },
  { from: '2f-west-corr', to: '2f-center', cost: 200 },
  { from: '2f-center', to: '2f-east-corr', cost: 200 },
  { from: '2f-east-corr', to: '2f-east-end', cost: 70 },
  { from: '2f-west-corr', to: '2f-west-stair', cost: 35 },
  { from: '2f-west-stair', to: '2f-west-south', cost: 170 },
  { from: '2f-east-corr', to: '2f-east-stair', cost: 35 },
  { from: '2f-east-stair', to: '2f-east-south', cost: 170 },

  // 3F
  { from: '3f-west-end', to: '3f-west-corr', cost: 75 },
  { from: '3f-west-corr', to: '3f-center-top', cost: 210 },
  { from: '3f-center-top', to: '3f-east-corr', cost: 210 },
  { from: '3f-east-corr', to: '3f-east-end', cost: 75 },
  { from: '3f-west-corr', to: '3f-west-stair', cost: 35 },
  { from: '3f-west-stair', to: '3f-west-mid', cost: 105 },
  { from: '3f-west-mid', to: '3f-west-low', cost: 130 },
  { from: '3f-east-corr', to: '3f-east-stair', cost: 35 },
  { from: '3f-east-stair', to: '3f-east-mid', cost: 105 },
  { from: '3f-east-mid', to: '3f-east-low', cost: 130 },
  { from: '3f-west-low', to: '3f-center-low', cost: 210 },
  { from: '3f-center-low', to: '3f-east-low', cost: 210 },

  // 4F
  { from: '4f-west-end', to: '4f-west-corr', cost: 75 },
  { from: '4f-west-corr', to: '4f-center', cost: 210 },
  { from: '4f-center', to: '4f-east-corr', cost: 210 },
  { from: '4f-east-corr', to: '4f-east-end', cost: 75 },
  { from: '4f-west-corr', to: '4f-west-stair', cost: 35 },
  { from: '4f-east-corr', to: '4f-east-stair', cost: 35 },

  // 5F
  { from: '5f-west-end', to: '5f-west-corr', cost: 75 },
  { from: '5f-west-corr', to: '5f-center', cost: 210 },
  { from: '5f-center', to: '5f-east-corr', cost: 210 },
  { from: '5f-east-corr', to: '5f-east-end', cost: 75 },
  { from: '5f-west-corr', to: '5f-west-stair', cost: 35 },
  { from: '5f-east-corr', to: '5f-east-stair', cost: 35 },

  // 階段昇降
  { from: '1f-west-stair', to: '2f-west-stair', cost: 180 },
  { from: '2f-west-stair', to: '3f-west-stair', cost: 180 },
  { from: '3f-west-stair', to: '4f-west-stair', cost: 180 },
  { from: '4f-west-stair', to: '5f-west-stair', cost: 180 },
  { from: '1f-east-stair', to: '2f-east-stair', cost: 180 },
  { from: '2f-east-stair', to: '3f-east-stair', cost: 180 },
  { from: '3f-east-stair', to: '4f-east-stair', cost: 180 },
  { from: '4f-east-stair', to: '5f-east-stair', cost: 180 }
];

const computeCampusRoute = (
  start: { label: string; floor: number; svgX: number; svgY: number },
  goal: { label: string; floor: number; svgX: number; svgY: number }
) => {
  // 屋外エリア（1Fかつ体育館側 x<215 または ドーム下エリア 420<x<640 && y>255）かどうか判定
  const isOutdoorPoint = (floor: number, x: number, y: number) =>
    floor === 1 && (x < 215 || (x > 420 && x < 640 && y > 255));

  const nearestNode = (floor: number, x: number, y: number) => {
    const outdoor = isOutdoorPoint(floor, x, y);
    const candidates = ROUTING_NODES.filter(
      (n) => n.floor === floor && Boolean(n.isOutdoor) === outdoor
    );
    let best = candidates[0];
    let bestD = Infinity;
    for (const c of candidates) {
      const d = Math.hypot(c.svgX - x, c.svgY - y);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best ? best.id : `${floor}f-center`;
  };

  const startId = nearestNode(start.floor, start.svgX, start.svgY);
  const goalId = nearestNode(goal.floor, goal.svgX, goal.svgY);

  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set(ROUTING_NODES.map((n) => n.id));
  for (const n of ROUTING_NODES) {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  }
  dist[startId] = 0;

  while (unvisited.size > 0) {
    let curr: string | null = null;
    let minVal = Infinity;
    for (const id of unvisited) {
      if (dist[id] < minVal) {
        minVal = dist[id];
        curr = id;
      }
    }
    if (!curr || curr === goalId) break;
    unvisited.delete(curr);

    for (const edge of ROUTING_EDGES) {
      const next = edge.from === curr ? edge.to : edge.to === curr ? edge.from : null;
      if (!next || !unvisited.has(next)) continue;
      const alt = dist[curr] + edge.cost;
      if (alt < dist[next]) {
        dist[next] = alt;
        prev[next] = curr;
      }
    }
  }

  const pathNodes: GraphNode[] = [];
  let trace: string | null = goalId;
  while (trace) {
    const node = ROUTING_NODES.find((n) => n.id === trace);
    if (node) pathNodes.unshift(node);
    trace = prev[trace];
  }

  const pointsByFloor: Record<number, { x: number; y: number }[]> = {};
  for (const node of pathNodes) {
    if (!pointsByFloor[node.floor]) pointsByFloor[node.floor] = [];
    pointsByFloor[node.floor].push({ x: node.svgX, y: node.svgY });
  }

  if (!pointsByFloor[start.floor]) pointsByFloor[start.floor] = [];
  pointsByFloor[start.floor].unshift({ x: start.svgX, y: start.svgY });

  if (!pointsByFloor[goal.floor]) pointsByFloor[goal.floor] = [];
  pointsByFloor[goal.floor].push({ x: goal.svgX, y: goal.svgY });

  const passesEntrance = pathNodes.some((n) => n.id === '1f-entrance');
  let stairUsed: string | null = null;
  for (let i = 0; i < pathNodes.length - 1; i++) {
    if (pathNodes[i].floor !== pathNodes[i + 1].floor) {
      stairUsed = pathNodes[i].stairName || '階段';
      break;
    }
  }

  const steps: string[] = [];
  if (passesEntrance && isOutdoorPoint(start.floor, start.svgX, start.svgY)) {
    steps.push('① ドーム下前の「生徒玄関」から校舎内へ入ります');
  } else if (passesEntrance && isOutdoorPoint(goal.floor, goal.svgX, goal.svgY)) {
    steps.push('① 1F「生徒玄関」から屋外エリアへ出ます');
  }

  if (start.floor === goal.floor) {
    steps.push(`${steps.length > 0 ? '② ' : ''}${start.floor}Fの通路を通って「${goal.label}」へ進みます`);
  } else {
    const dir = goal.floor > start.floor ? '上がる' : '下りる';
    const stepNum1 = steps.length > 0 ? '② ' : '① ';
    const stepNum2 = steps.length > 0 ? '③ ' : '② ';
    steps.push(`${stepNum1}${start.floor}Fの${stairUsed}から${goal.floor}Fへ${dir}`);
    steps.push(`${stepNum2}${goal.floor}Fの廊下を通って「${goal.label}」へ`);
  }

  return { pointsByFloor, steps, fromFloor: start.floor, toFloor: goal.floor, stairUsed };
};
