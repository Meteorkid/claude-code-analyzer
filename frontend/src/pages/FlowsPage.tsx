import { useState, useEffect, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  type NodeProps,
  Handle,
  Position,
} from "@xyflow/react";
import {
  Title,
  Text,
  Stack,
  Tabs,
  Paper,
  Group,
  Badge,
  Box,
  Skeleton,
  Drawer,
  ScrollArea,
  Divider,
  useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import ErrorState from "../components/ErrorState";

interface FlowStep {
  id: string;
  type: string;
  label: string;
  description: string;
  details: string;
}

interface FlowEdge {
  source: string;
  target: string;
  label?: string;
}

interface FlowData {
  id: string;
  name: string;
  description: string;
  steps: FlowStep[];
  edges: FlowEdge[];
}

const stepTypeColors: Record<string, { bg: string; border: string; emoji: string }> = {
  start: { bg: "#e8f5e9", border: "#2e7d32", emoji: "▶" },
  process: { bg: "#e3f2fd", border: "#1976d2", emoji: "⚙" },
  decision: { bg: "#fff3e0", border: "#e65100", emoji: "❓" },
  end: { bg: "#fce4ec", border: "#c62828", emoji: "🏁" },
};

const stepTypeColorsDark: Record<string, { bg: string; border: string; emoji: string }> = {
  start: { bg: "#1a2a1a", border: "#66bb6a", emoji: "▶" },
  process: { bg: "#1a2332", border: "#42a5f5", emoji: "⚙" },
  decision: { bg: "#2a1f10", border: "#ff9800", emoji: "❓" },
  end: { bg: "#2a1520", border: "#ef5350", emoji: "🏁" },
};

function FlowStepNode({ data }: NodeProps) {
  const { colorScheme } = useMantineColorScheme();
  const colorMap = colorScheme === "dark" ? stepTypeColorsDark : stepTypeColors;
  const colors = colorMap[data.stepType as string] || colorMap.process;

  return (
    <div
      style={{
        padding: "12px 16px",
        borderRadius: 10,
        border: `2px solid ${colors.border}`,
        backgroundColor: colors.bg,
        minWidth: 140,
        textAlign: "center",
        cursor: "pointer",
      }}
    >
      <Handle type="target" position={Position.Top} />
      <Text size="xs" mb={2}>
        {colors.emoji}
      </Text>
      <Text fw={700} size="sm">
        {data.label as string}
      </Text>
      <Text size="xs" c="dimmed" lineClamp={2} mt={4}>
        {data.description as string}
      </Text>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

const nodeTypes: NodeTypes = {
  flowStep: FlowStepNode,
};

function FlowDiagram({ flow }: { flow: FlowData }) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedStep, setSelectedStep] = useState<FlowStep | null>(null);
  const [drawerOpened, { open: openDrawer, close: closeDrawer }] =
    useDisclosure(false);

  useEffect(() => {
    // 自动布局：垂直排列
    const cols = 3;
    const xGap = 220;
    const yGap = 140;

    // 拓扑排序确定位置
    const inDegree: Record<string, number> = {};
    const adjacency: Record<string, string[]> = {};
    flow.steps.forEach((s) => {
      inDegree[s.id] = 0;
      adjacency[s.id] = [];
    });
    flow.edges.forEach((e) => {
      inDegree[e.target] = (inDegree[e.target] || 0) + 1;
      if (!adjacency[e.source]) adjacency[e.source] = [];
      adjacency[e.source].push(e.target);
    });

    const queue: string[] = [];
    Object.entries(inDegree).forEach(([id, deg]) => {
      if (deg === 0) queue.push(id);
    });

    const levels: Record<string, number> = {};
    let level = 0;
    const visited = new Set<string>();

    while (queue.length > 0) {
      const size = queue.length;
      for (let i = 0; i < size; i++) {
        const id = queue.shift()!;
        if (visited.has(id)) continue;
        visited.add(id);
        levels[id] = level;
        (adjacency[id] || []).forEach((next) => {
          inDegree[next]--;
          if (inDegree[next] <= 0 && !visited.has(next)) {
            queue.push(next);
          }
        });
      }
      level++;
    }

    // 给未访问的节点分配层级
    flow.steps.forEach((s) => {
      if (levels[s.id] === undefined) {
        levels[s.id] = level++;
      }
    });

    // 每层的节点计数
    const levelCount: Record<number, number> = {};
    const flowNodes: Node[] = flow.steps.map((s) => {
      const l = levels[s.id] || 0;
      const idx = levelCount[l] || 0;
      levelCount[l] = idx + 1;

      return {
        id: s.id,
        type: "flowStep",
        position: {
          x: idx * xGap,
          y: l * yGap,
        },
        data: {
          label: s.label,
          description: s.description,
          stepType: s.type,
          details: s.details,
        },
      };
    });

    const flowEdges: Edge[] = flow.edges.map((e, i) => ({
      id: `fe-${i}`,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: true,
      style: { stroke: "#666" },
      labelStyle: { fontSize: 11, fill: "#888" },
    }));

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [flow]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const step = flow.steps.find((s) => s.id === node.id);
      if (step) {
        setSelectedStep(step);
        openDrawer();
      }
    },
    [flow]
  );

  return (
    <>
      <Paper withBorder style={{ height: 500 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.3}
          maxZoom={2}
        >
          <Background />
          <Controls />
        </ReactFlow>
      </Paper>

      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        position="right"
        size="md"
        title={selectedStep?.label}
      >
        {selectedStep && (
          <ScrollArea h="calc(100vh - 100px)">
            <Stack>
              <Badge>{selectedStep.type}</Badge>
              <Text>{selectedStep.description}</Text>
              <Divider />
              <Title order={4}>详细说明</Title>
              <Text size="sm">{selectedStep.details}</Text>
            </Stack>
          </ScrollArea>
        )}
      </Drawer>
    </>
  );
}

export default function FlowsPage() {
  const [flows, setFlows] = useState<FlowData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setError(null);
    fetch("/api/flows")
      .then((r) => r.json())
      .then(setFlows)
      .catch((err) => { console.error(err); setError("加载流程数据失败"); });
  };

  useEffect(loadData, []);

  if (error) return <ErrorState message={error} onRetry={loadData} />;

  if (flows.length === 0) {
    return (
      <Stack>
        <Skeleton height={30} width="40%" />
        <Skeleton height={500} />
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      <Box>
        <Title order={1}>关键流程图</Title>
        <Text c="dimmed">
          可视化展示 Claude Code 的核心执行流程，点击节点查看详细说明
        </Text>
      </Box>

      <Tabs defaultValue={flows[0]?.id}>
        <Tabs.List>
          {flows.map((flow) => (
            <Tabs.Tab key={flow.id} value={flow.id}>
              {flow.name}
            </Tabs.Tab>
          ))}
        </Tabs.List>

        {flows.map((flow) => (
          <Tabs.Panel key={flow.id} value={flow.id} pt="xl">
            <Text c="dimmed" mb="md">
              {flow.description}
            </Text>
            <FlowDiagram flow={flow} />
          </Tabs.Panel>
        ))}
      </Tabs>
    </Stack>
  );
}
