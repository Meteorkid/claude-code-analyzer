import { useState, useEffect, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  type NodeProps,
  Handle,
  Position,
} from "@xyflow/react";
import dagre from "dagre";
import {
  Box,
  Text,
  Paper,
  Title,
  Group,
  Badge,
  Stack,
  Drawer,
  ScrollArea,
  Divider,
  Skeleton,
  useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import ErrorState from "../components/ErrorState";
import {
  IconX,
  IconMaximize,
  IconZoomIn,
  IconZoomOut,
  IconRefresh,
} from "@tabler/icons-react";

interface ArchNode {
  id: string;
  type: string;
  label: string;
  description: string;
  category: string;
  details: string;
}

interface ArchEdge {
  source: string;
  target: string;
  label?: string;
}

interface ArchData {
  nodes: ArchNode[];
  edges: ArchEdge[];
}

const categoryColors: Record<string, { bg: string; border: string }> = {
  interface: { bg: "#e3f2fd", border: "#1976d2" },
  core: { bg: "#fce4ec", border: "#c62828" },
  security: { bg: "#fff3e0", border: "#e65100" },
  extension: { bg: "#e8f5e9", border: "#2e7d32" },
  external: { bg: "#f3e5f5", border: "#7b1fa2" },
  io: { bg: "#e0f7fa", border: "#00695c" },
};

const categoryColorsDark: Record<string, { bg: string; border: string }> = {
  interface: { bg: "#1a2332", border: "#42a5f5" },
  core: { bg: "#2a1520", border: "#ef5350" },
  security: { bg: "#2a1f10", border: "#ff9800" },
  extension: { bg: "#1a2a1a", border: "#66bb6a" },
  external: { bg: "#2a1a2e", border: "#ab47bc" },
  io: { bg: "#1a2a2a", border: "#26c6da" },
};

const categoryLabels: Record<string, string> = {
  interface: "用户接口",
  core: "核心引擎",
  security: "安全机制",
  extension: "扩展机制",
  external: "外部服务",
  io: "I/O 操作",
};

function ArchNodeComponent({ data }: NodeProps) {
  const { colorScheme } = useMantineColorScheme();
  const colorMap = colorScheme === "dark" ? categoryColorsDark : categoryColors;
  const colors = colorMap[data.category as string] || colorMap.core;

  return (
    <div
      style={{
        padding: "12px 16px",
        borderRadius: 12,
        border: `2px solid ${colors.border}`,
        backgroundColor: colors.bg,
        minWidth: 160,
        textAlign: "center",
        cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      <Handle type="target" position={Position.Top} />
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
  archNode: ArchNodeComponent,
};

export default function ArchitecturePage() {
  const { colorScheme } = useMantineColorScheme();
  const [archData, setArchData] = useState<ArchData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null);
  const [drawerOpened, { open: openDrawer, close: closeDrawer }] =
    useDisclosure(false);

  const loadData = () => {
    setError(null);
    fetch("/api/architecture")
      .then((r) => r.json())
      .then((data: ArchData) => {
        setArchData(data);

        // dagre 自动布局
        const g = new dagre.graphlib.Graph();
        g.setDefaultEdgeLabel(() => ({}));
        g.setGraph({ rankdir: "TB", nodesep: 100, ranksep: 120, marginx: 20, marginy: 20 });

        data.nodes.forEach((n) => {
          g.setNode(n.id, { width: 180, height: 60 });
        });
        data.edges.forEach((e) => {
          g.setEdge(e.source, e.target);
        });

        dagre.layout(g);

        const flowNodes: Node[] = data.nodes.map((n) => {
          const pos = g.node(n.id);
          return {
            id: n.id,
            type: "archNode",
            position: { x: pos.x - 90, y: pos.y - 30 },
            data: {
              label: n.label,
              description: n.description,
              category: n.category,
              details: n.details,
            },
          };
        });

        const flowEdges: Edge[] = data.edges.map((e, i) => ({
          id: `e-${i}`,
          source: e.source,
          target: e.target,
          label: e.label,
          animated: true,
          style: { stroke: "#888" },
          labelStyle: { fontSize: 11, fill: "#888" },
        }));

        setNodes(flowNodes);
        setEdges(flowEdges);
      })
      .catch((err) => { console.error(err); setError("加载架构数据失败"); });
  };

  useEffect(loadData, []);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (archData) {
        const original = archData.nodes.find((n) => n.id === node.id);
        if (original) {
          setSelectedNode(original);
          openDrawer();
        }
      }
    },
    [archData]
  );

  if (error) return <ErrorState message={error} onRetry={loadData} />;

  if (!archData) {
    return <Skeleton height={600} />;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Box>
          <Title order={1}>架构总览</Title>
          <Text c="dimmed">点击节点查看详细说明，拖拽和缩放浏览整体架构</Text>
        </Box>
        <Group wrap="wrap">
          {Object.entries(categoryLabels).map(([key, label]) => {
            const colors = (colorScheme === "dark" ? categoryColorsDark : categoryColors)[key];
            return (
              <Group key={key} gap={6}>
                <Box
                  w={12}
                  h={12}
                  style={{ borderRadius: 3, background: colors.border }}
                />
                <Text size="xs">{label}</Text>
              </Group>
            );
          })}
        </Group>
      </Group>

      <Paper
        withBorder
        style={{
          height: "calc(100vh - 260px)",
          minHeight: 500,
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={2}
        >
          <Background />
          <Controls />
          <MiniMap
            nodeStrokeWidth={3}
            zoomable
            pannable
            style={{ height: 120, width: 180 }}
          />
        </ReactFlow>
      </Paper>

      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        position="right"
        size="md"
        title={
          selectedNode && (
            <Group>
              <Badge color="blue">
                {categoryLabels[selectedNode.category] || selectedNode.category}
              </Badge>
              <Text fw={700}>{selectedNode.label}</Text>
            </Group>
          )
        }
      >
        {selectedNode && (
          <ScrollArea h="calc(100vh - 100px)">
            <Stack>
              <Text>{selectedNode.description}</Text>
              <Divider />
              <Title order={4}>详细说明</Title>
              <Text size="sm">{selectedNode.details}</Text>
            </Stack>
          </ScrollArea>
        )}
      </Drawer>
    </Stack>
  );
}
