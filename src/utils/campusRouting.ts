export interface MapWaypoint {
  id: string;
  label: string;
  floor: number;
  svgX: number;
  svgY: number;
  nearestCorridorNodeId?: string;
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
  isCorridor?: boolean;
}

const ROUTING_NODES: GraphNode[] = [
  // 1F 屋外（ドーム下・屋外広場のみ）
  { id: '1f-outdoor-dome-top', floor: 1, svgX: 530, svgY: 280, isOutdoor: true },
  { id: '1f-outdoor-dome', floor: 1, svgX: 530, svgY: 385, isOutdoor: true },

  // 1F 生徒玄関（唯一の屋内・屋外接続ゲート）
  { id: '1f-entrance', floor: 1, svgX: 530, svgY: 218 },

  // 1F 校舎内廊下・階段（体育館側もすべて屋内廊下 x=168 で接続）
  { id: '1f-gym-top', floor: 1, svgX: 168, svgY: 155 },
  { id: '1f-gym-north', floor: 1, svgX: 168, svgY: 168 },
  { id: '1f-gym-south', floor: 1, svgX: 168, svgY: 306 },
  { id: '1f-west-stair-corr', floor: 1, svgX: 268, svgY: 168 },
  { id: '1f-west-stair', floor: 1, svgX: 268, svgY: 204, stairName: '西階段' },
  { id: '1f-west-corr', floor: 1, svgX: 311, svgY: 168 },
  { id: '1f-center', floor: 1, svgX: 530, svgY: 168 },
  { id: '1f-east-corr', floor: 1, svgX: 729, svgY: 168 },
  { id: '1f-east-stair-corr', floor: 1, svgX: 772, svgY: 168 },
  { id: '1f-east-stair', floor: 1, svgX: 772, svgY: 204, stairName: '東階段' },
  { id: '1f-east-end', floor: 1, svgX: 815, svgY: 168 },
  { id: '1f-west-mid', floor: 1, svgX: 311, svgY: 330 },
  { id: '1f-west-south', floor: 1, svgX: 311, svgY: 476 },
  { id: '1f-south-west-stair', floor: 1, svgX: 248, svgY: 540, stairName: '南西階段' },
  { id: '1f-east-mid', floor: 1, svgX: 729, svgY: 330 },
  { id: '1f-east-south', floor: 1, svgX: 729, svgY: 476 },
  { id: '1f-south-east-stair', floor: 1, svgX: 785, svgY: 475, stairName: '南東階段' },
  { id: '1f-east-bottom', floor: 1, svgX: 729, svgY: 540 },
  { id: '1f-se-corner', floor: 1, svgX: 805, svgY: 540 },
  { id: '1f-se-south', floor: 1, svgX: 805, svgY: 610 },

  // 2F 廊下・階段（左右の縦廊下 x=231 / x=809 と多目的ホール接続に対応）
  { id: '2f-west-north', floor: 2, svgX: 231, svgY: 148 },
  { id: '2f-west-end', floor: 2, svgX: 231, svgY: 168 },
  { id: '2f-west-south', floor: 2, svgX: 231, svgY: 200 },
  { id: '2f-west-stair-corr', floor: 2, svgX: 268, svgY: 168 },
  { id: '2f-west-stair', floor: 2, svgX: 268, svgY: 204, stairName: '西階段' },
  { id: '2f-west-corr', floor: 2, svgX: 311, svgY: 168 },
  { id: '2f-center', floor: 2, svgX: 520, svgY: 168 },
  { id: '2f-east-corr', floor: 2, svgX: 729, svgY: 168 },
  { id: '2f-east-stair-corr', floor: 2, svgX: 772, svgY: 168 },
  { id: '2f-east-stair', floor: 2, svgX: 772, svgY: 204, stairName: '東階段' },
  { id: '2f-east-north', floor: 2, svgX: 809, svgY: 148 },
  { id: '2f-east-end', floor: 2, svgX: 809, svgY: 168 },
  { id: '2f-east-south', floor: 2, svgX: 809, svgY: 200 },
  { id: '2f-west-mid', floor: 2, svgX: 311, svgY: 330 },
  { id: '2f-west-low', floor: 2, svgX: 311, svgY: 448 },
  { id: '2f-south-west-stair-corr', floor: 2, svgX: 352, svgY: 448 },
  { id: '2f-south-west-stair', floor: 2, svgX: 248, svgY: 466, stairName: '南西階段' },
  { id: '2f-center-low', floor: 2, svgX: 520, svgY: 448 },
  { id: '2f-south-east-stair-corr', floor: 2, svgX: 688, svgY: 448 },
  { id: '2f-south-east-stair', floor: 2, svgX: 785, svgY: 492, stairName: '南東階段' },
  { id: '2f-east-mid', floor: 2, svgX: 729, svgY: 330 },
  { id: '2f-east-low', floor: 2, svgX: 729, svgY: 448 },
  { id: '2f-east-bottom', floor: 2, svgX: 729, svgY: 496 },
  { id: '2f-multihall-top', floor: 2, svgX: 729, svgY: 448 },
  { id: '2f-multihall-north', floor: 2, svgX: 729, svgY: 498 },
  { id: '2f-multihall-entry', floor: 2, svgX: 708, svgY: 532 },
  { id: '2f-se-corner', floor: 2, svgX: 805, svgY: 496 },
  { id: '2f-se-south', floor: 2, svgX: 805, svgY: 585 },

  // 3F 廊下・階段
  { id: '3f-west-end', floor: 3, svgX: 225, svgY: 168 },
  { id: '3f-west-stair-corr', floor: 3, svgX: 268, svgY: 168 },
  { id: '3f-west-stair', floor: 3, svgX: 268, svgY: 204, stairName: '西階段' },
  { id: '3f-west-corr', floor: 3, svgX: 311, svgY: 168 },
  { id: '3f-center-top', floor: 3, svgX: 520, svgY: 168 },
  { id: '3f-east-corr', floor: 3, svgX: 729, svgY: 168 },
  { id: '3f-east-stair-corr', floor: 3, svgX: 772, svgY: 168 },
  { id: '3f-east-stair', floor: 3, svgX: 772, svgY: 204, stairName: '東階段' },
  { id: '3f-east-end', floor: 3, svgX: 815, svgY: 168 },
  { id: '3f-west-mid', floor: 3, svgX: 311, svgY: 315 },
  { id: '3f-west-low', floor: 3, svgX: 311, svgY: 431 },
  { id: '3f-south-west-stair-corr', floor: 3, svgX: 352, svgY: 431 },
  { id: '3f-south-west-stair', floor: 3, svgX: 248, svgY: 490, stairName: '南西階段' },
  { id: '3f-center-low', floor: 3, svgX: 520, svgY: 431 },
  { id: '3f-south-east-stair-corr', floor: 3, svgX: 688, svgY: 431 },
  { id: '3f-south-east-stair', floor: 3, svgX: 785, svgY: 496, stairName: '南東階段' },
  { id: '3f-east-mid', floor: 3, svgX: 729, svgY: 315 },
  { id: '3f-east-low', floor: 3, svgX: 729, svgY: 431 },

  // 4F 廊下・階段
  { id: '4f-west-end', floor: 4, svgX: 225, svgY: 168 },
  { id: '4f-west-stair-corr', floor: 4, svgX: 268, svgY: 168 },
  { id: '4f-west-stair', floor: 4, svgX: 268, svgY: 204, stairName: '西階段' },
  { id: '4f-west-corr', floor: 4, svgX: 311, svgY: 168 },
  { id: '4f-center', floor: 4, svgX: 520, svgY: 168 },
  { id: '4f-east-corr', floor: 4, svgX: 729, svgY: 168 },
  { id: '4f-east-stair-corr', floor: 4, svgX: 772, svgY: 168 },
  { id: '4f-east-stair', floor: 4, svgX: 772, svgY: 204, stairName: '東階段' },
  { id: '4f-east-end', floor: 4, svgX: 815, svgY: 168 },

  // 5F 廊下・階段
  { id: '5f-west-end', floor: 5, svgX: 225, svgY: 168 },
  { id: '5f-west-stair-corr', floor: 5, svgX: 268, svgY: 168 },
  { id: '5f-west-stair', floor: 5, svgX: 268, svgY: 204, stairName: '西階段' },
  { id: '5f-west-corr', floor: 5, svgX: 311, svgY: 168 },
  { id: '5f-center', floor: 5, svgX: 520, svgY: 168 },
  { id: '5f-east-corr', floor: 5, svgX: 729, svgY: 168 },
  { id: '5f-east-stair-corr', floor: 5, svgX: 772, svgY: 168 },
  { id: '5f-east-stair', floor: 5, svgX: 772, svgY: 204, stairName: '東階段' },
  { id: '5f-east-end', floor: 5, svgX: 815, svgY: 168 }
];

const ROUTING_EDGES: GraphEdge[] = [
  // 屋外 & 生徒玄関
  { from: '1f-outdoor-dome-top', to: '1f-outdoor-dome', cost: 105, isCorridor: true },
  { from: '1f-outdoor-dome-top', to: '1f-entrance', cost: 62 },
  { from: '1f-entrance', to: '1f-center', cost: 50 },

  // 1F 校舎内廊下
  { from: '1f-gym-top', to: '1f-gym-north', cost: 13, isCorridor: true },
  { from: '1f-gym-north', to: '1f-gym-south', cost: 138, isCorridor: true },
  { from: '1f-gym-north', to: '1f-west-stair-corr', cost: 100, isCorridor: true },
  { from: '1f-west-stair-corr', to: '1f-west-corr', cost: 43, isCorridor: true },
  { from: '1f-west-stair-corr', to: '1f-west-stair', cost: 36 },
  { from: '1f-west-corr', to: '1f-center', cost: 219, isCorridor: true },
  { from: '1f-center', to: '1f-east-corr', cost: 199, isCorridor: true },
  { from: '1f-east-corr', to: '1f-east-stair-corr', cost: 43, isCorridor: true },
  { from: '1f-east-stair-corr', to: '1f-east-end', cost: 43, isCorridor: true },
  { from: '1f-east-stair-corr', to: '1f-east-stair', cost: 36 },
  { from: '1f-west-corr', to: '1f-west-mid', cost: 162, isCorridor: true },
  { from: '1f-west-mid', to: '1f-west-south', cost: 146, isCorridor: true },
  { from: '1f-west-south', to: '1f-south-west-stair', cost: 41 },
  { from: '1f-east-corr', to: '1f-east-mid', cost: 162, isCorridor: true },
  { from: '1f-east-mid', to: '1f-east-south', cost: 146, isCorridor: true },
  { from: '1f-east-south', to: '1f-south-east-stair', cost: 41 },
  { from: '1f-east-south', to: '1f-east-bottom', cost: 64, isCorridor: true },
  { from: '1f-east-bottom', to: '1f-se-corner', cost: 76, isCorridor: true },
  { from: '1f-se-corner', to: '1f-se-south', cost: 70, isCorridor: true },

  // 2F
  { from: '2f-west-north', to: '2f-west-end', cost: 20, isCorridor: true },
  { from: '2f-west-end', to: '2f-west-south', cost: 32, isCorridor: true },
  { from: '2f-west-end', to: '2f-west-stair-corr', cost: 37, isCorridor: true },
  { from: '2f-west-stair-corr', to: '2f-west-corr', cost: 43, isCorridor: true },
  { from: '2f-west-stair-corr', to: '2f-west-stair', cost: 36 },
  { from: '2f-west-corr', to: '2f-center', cost: 209, isCorridor: true },
  { from: '2f-center', to: '2f-east-corr', cost: 209, isCorridor: true },
  { from: '2f-east-corr', to: '2f-east-stair-corr', cost: 43, isCorridor: true },
  { from: '2f-east-stair-corr', to: '2f-east-end', cost: 37, isCorridor: true },
  { from: '2f-east-north', to: '2f-east-end', cost: 20, isCorridor: true },
  { from: '2f-east-end', to: '2f-east-south', cost: 32, isCorridor: true },
  { from: '2f-east-stair-corr', to: '2f-east-stair', cost: 36 },
  { from: '2f-west-corr', to: '2f-west-mid', cost: 162, isCorridor: true },
  { from: '2f-west-mid', to: '2f-west-low', cost: 118, isCorridor: true },
  { from: '2f-west-low', to: '2f-south-west-stair-corr', cost: 41, isCorridor: true },
  { from: '2f-west-low', to: '2f-south-west-stair', cost: 45 },
  { from: '2f-south-west-stair-corr', to: '2f-center-low', cost: 168, isCorridor: true },
  { from: '2f-center-low', to: '2f-multihall-top', cost: 126, isCorridor: true },
  { from: '2f-south-east-stair-corr', to: '2f-multihall-top', cost: 42, isCorridor: true },
  { from: '2f-multihall-top', to: '2f-east-low', cost: 1, isCorridor: true },
  { from: '2f-multihall-north', to: '2f-multihall-entry', cost: 40, isCorridor: true },
  { from: '2f-multihall-top', to: '2f-multihall-north', cost: 67, isCorridor: true },
  { from: '2f-east-bottom', to: '2f-multihall-entry', cost: 44, isCorridor: true },
  { from: '2f-east-low', to: '2f-south-east-stair', cost: 45 },
  { from: '2f-south-east-stair-corr', to: '2f-east-low', cost: 41, isCorridor: true },
  { from: '2f-east-corr', to: '2f-east-mid', cost: 162, isCorridor: true },
  { from: '2f-east-mid', to: '2f-east-low', cost: 118, isCorridor: true },
  { from: '2f-east-low', to: '2f-east-bottom', cost: 48, isCorridor: true },
  { from: '2f-east-bottom', to: '2f-multihall-entry', cost: 44, isCorridor: true },
  { from: '2f-east-bottom', to: '2f-se-corner', cost: 76, isCorridor: true },
  { from: '2f-se-corner', to: '2f-se-south', cost: 89, isCorridor: true },

  // 3F
  { from: '3f-west-end', to: '3f-west-stair-corr', cost: 43, isCorridor: true },
  { from: '3f-west-stair-corr', to: '3f-west-corr', cost: 43, isCorridor: true },
  { from: '3f-west-stair-corr', to: '3f-west-stair', cost: 36 },
  { from: '3f-west-corr', to: '3f-center-top', cost: 209, isCorridor: true },
  { from: '3f-center-top', to: '3f-east-corr', cost: 209, isCorridor: true },
  { from: '3f-east-corr', to: '3f-east-stair-corr', cost: 43, isCorridor: true },
  { from: '3f-east-stair-corr', to: '3f-east-end', cost: 43, isCorridor: true },
  { from: '3f-east-stair-corr', to: '3f-east-stair', cost: 36 },
  { from: '3f-west-corr', to: '3f-west-mid', cost: 147, isCorridor: true },
  { from: '3f-west-mid', to: '3f-west-low', cost: 116, isCorridor: true },
  { from: '3f-west-low', to: '3f-south-west-stair-corr', cost: 41, isCorridor: true },
  { from: '3f-west-low', to: '3f-south-west-stair', cost: 45 },
  { from: '3f-south-west-stair-corr', to: '3f-center-low', cost: 168, isCorridor: true },
  { from: '3f-center-low', to: '3f-south-east-stair-corr', cost: 168, isCorridor: true },
  { from: '3f-east-low', to: '3f-south-east-stair', cost: 45 },
  { from: '3f-south-east-stair-corr', to: '3f-east-low', cost: 41, isCorridor: true },
  { from: '3f-east-corr', to: '3f-east-mid', cost: 147, isCorridor: true },
  { from: '3f-east-mid', to: '3f-east-low', cost: 116, isCorridor: true },

  // 4F
  { from: '4f-west-end', to: '4f-west-stair-corr', cost: 43, isCorridor: true },
  { from: '4f-west-stair-corr', to: '4f-west-corr', cost: 43, isCorridor: true },
  { from: '4f-west-stair-corr', to: '4f-west-stair', cost: 36 },
  { from: '4f-west-corr', to: '4f-center', cost: 209, isCorridor: true },
  { from: '4f-center', to: '4f-east-corr', cost: 209, isCorridor: true },
  { from: '4f-east-corr', to: '4f-east-stair-corr', cost: 43, isCorridor: true },
  { from: '4f-east-stair-corr', to: '4f-east-end', cost: 43, isCorridor: true },
  { from: '4f-east-stair-corr', to: '4f-east-stair', cost: 36 },

  // 5F
  { from: '5f-west-end', to: '5f-west-stair-corr', cost: 43, isCorridor: true },
  { from: '5f-west-stair-corr', to: '5f-west-corr', cost: 43, isCorridor: true },
  { from: '5f-west-stair-corr', to: '5f-west-stair', cost: 36 },
  { from: '5f-west-corr', to: '5f-center', cost: 209, isCorridor: true },
  { from: '5f-center', to: '5f-east-corr', cost: 209, isCorridor: true },
  { from: '5f-east-corr', to: '5f-east-stair-corr', cost: 43, isCorridor: true },
  { from: '5f-east-stair-corr', to: '5f-east-end', cost: 43, isCorridor: true },
  { from: '5f-east-stair-corr', to: '5f-east-stair', cost: 36 },

  // 階段昇降
  { from: '1f-west-stair', to: '2f-west-stair', cost: 180 },
  { from: '2f-west-stair', to: '3f-west-stair', cost: 180 },
  { from: '3f-west-stair', to: '4f-west-stair', cost: 180 },
  { from: '4f-west-stair', to: '5f-west-stair', cost: 180 },
  { from: '1f-east-stair', to: '2f-east-stair', cost: 180 },
  { from: '2f-east-stair', to: '3f-east-stair', cost: 180 },
  { from: '3f-east-stair', to: '4f-east-stair', cost: 180 },
  { from: '4f-east-stair', to: '5f-east-stair', cost: 180 },
  { from: '1f-south-west-stair', to: '2f-south-west-stair', cost: 180 },
  { from: '2f-south-west-stair', to: '3f-south-west-stair', cost: 180 },
  { from: '1f-south-east-stair', to: '2f-south-east-stair', cost: 180 },
  { from: '2f-south-east-stair', to: '3f-south-east-stair', cost: 180 }
];

export const computeCampusRoute = (
  start: { label: string; floor: number; svgX: number; svgY: number },
  goal: { label: string; floor: number; svgX: number; svgY: number }
) => {
  const isOutdoorPoint = (floor: number, x: number, y: number) =>
    floor === 1 && x > 420 && x < 640 && y > 255;

  const nodeMap = new Map<string, GraphNode>(ROUTING_NODES.map((n) => [n.id, n]));

  const projectOntoCorridor = (floor: number, x: number, y: number, virtualId: string) => {
    const outdoor = isOutdoorPoint(floor, x, y);
    let bestEdge: GraphEdge | null = null;
    let bestProj = { x, y };
    let bestDist = Infinity;

    for (const edge of ROUTING_EDGES) {
      if (!edge.isCorridor) continue;
      const a = nodeMap.get(edge.from);
      const b = nodeMap.get(edge.to);
      if (!a || !b || a.floor !== floor || b.floor !== floor) continue;
      if (Boolean(a.isOutdoor) !== outdoor || Boolean(b.isOutdoor) !== outdoor) continue;

      const dx = b.svgX - a.svgX;
      const dy = b.svgY - a.svgY;
      const lenSq = dx * dx + dy * dy;
      const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((x - a.svgX) * dx + (y - a.svgY) * dy) / lenSq));
      const px = Math.round(a.svgX + t * dx);
      const py = Math.round(a.svgY + t * dy);
      const d = Math.hypot(px - x, py - y);
      if (d < bestDist) {
        bestDist = d;
        bestEdge = edge;
        bestProj = { x: px, y: py };
      }
    }

    const vNode: GraphNode = {
      id: virtualId,
      floor,
      svgX: bestProj.x,
      svgY: bestProj.y,
      isOutdoor: outdoor
    };
    const extraEdges: GraphEdge[] = [];
    if (bestEdge) {
      const a = nodeMap.get(bestEdge.from)!;
      const b = nodeMap.get(bestEdge.to)!;
      extraEdges.push({ from: virtualId, to: a.id, cost: Math.hypot(vNode.svgX - a.svgX, vNode.svgY - a.svgY) });
      extraEdges.push({ from: virtualId, to: b.id, cost: Math.hypot(vNode.svgX - b.svgX, vNode.svgY - b.svgY) });
    }
    return { vNode, bestEdge, extraEdges };
  };

  const startProj = projectOntoCorridor(start.floor, start.svgX, start.svgY, '__start__');
  const goalProj = projectOntoCorridor(goal.floor, goal.svgX, goal.svgY, '__goal__');

  const allNodes: GraphNode[] = [...ROUTING_NODES, startProj.vNode, goalProj.vNode];
  const allEdges: GraphEdge[] = [...ROUTING_EDGES, ...startProj.extraEdges, ...goalProj.extraEdges];
  if (startProj.bestEdge && startProj.bestEdge === goalProj.bestEdge) {
    allEdges.push({
      from: '__start__',
      to: '__goal__',
      cost: Math.hypot(startProj.vNode.svgX - goalProj.vNode.svgX, startProj.vNode.svgY - goalProj.vNode.svgY)
    });
  }

  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set(allNodes.map((n) => n.id));
  for (const n of allNodes) {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  }
  dist['__start__'] = 0;

  while (unvisited.size > 0) {
    let curr: string | null = null;
    let minVal = Infinity;
    for (const id of unvisited) {
      if (dist[id] < minVal) {
        minVal = dist[id];
        curr = id;
      }
    }
    if (!curr || curr === '__goal__') break;
    unvisited.delete(curr);

    for (const edge of allEdges) {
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
  let trace: string | null = '__goal__';
  while (trace) {
    const node = allNodes.find((n) => n.id === trace);
    if (node) pathNodes.unshift(node);
    trace = prev[trace];
  }

  const pointsByFloor: Record<number, { x: number; y: number }[]> = {};
  for (const node of pathNodes) {
    if (!pointsByFloor[node.floor]) pointsByFloor[node.floor] = [];
    const list = pointsByFloor[node.floor];
    const last = list[list.length - 1];
    if (!last || last.x !== node.svgX || last.y !== node.svgY) {
      list.push({ x: node.svgX, y: node.svgY });
    }
  }

  if (!pointsByFloor[start.floor]) pointsByFloor[start.floor] = [];
  if (pointsByFloor[start.floor][0]?.x !== start.svgX || pointsByFloor[start.floor][0]?.y !== start.svgY) {
    pointsByFloor[start.floor].unshift({ x: start.svgX, y: start.svgY });
  }

  if (!pointsByFloor[goal.floor]) pointsByFloor[goal.floor] = [];
  const goalList = pointsByFloor[goal.floor];
  if (goalList[goalList.length - 1]?.x !== goal.svgX || goalList[goalList.length - 1]?.y !== goal.svgY) {
    goalList.push({ x: goal.svgX, y: goal.svgY });
  }

  const passesEntrance = pathNodes.some((n) => n.id === '1f-entrance');
  let stairUsed: string | null = null;
  for (let i = 0; i < pathNodes.length - 1; i++) {
    if (pathNodes[i].floor !== pathNodes[i + 1].floor) {
      stairUsed = pathNodes[i].stairName || '階段';
      break;
    }
  }

  const cleanGoalLabel = goal.label.replace(/\s*\(\d+F\)$/, '');

  const steps: string[] = [];
  if (passesEntrance && isOutdoorPoint(start.floor, start.svgX, start.svgY)) {
    steps.push('① ドーム下前の「生徒玄関」から校舎内へ入ります');
  } else if (passesEntrance && isOutdoorPoint(goal.floor, goal.svgX, goal.svgY)) {
    steps.push('① 1F「生徒玄関」から屋外エリアへ出ます');
  }

  if (start.floor === goal.floor) {
    steps.push(`${steps.length > 0 ? '② ' : ''}${start.floor}Fの通路を通って「${cleanGoalLabel}」へ進みます`);
  } else {
    const dir = goal.floor > start.floor ? '上がる' : '下りる';
    const stepNum1 = steps.length > 0 ? '② ' : '① ';
    const stepNum2 = steps.length > 0 ? '③ ' : '② ';
    steps.push(`${stepNum1}${start.floor}Fの${stairUsed}から${goal.floor}Fへ${dir}`);
    steps.push(`${stepNum2}${goal.floor}Fの廊下を通って「${cleanGoalLabel}」へ`);
  }

  return { pointsByFloor, steps, fromFloor: start.floor, toFloor: goal.floor, stairUsed };
};
