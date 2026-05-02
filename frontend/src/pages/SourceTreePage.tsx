import { useState, useEffect } from "react";
import {
  Title,
  Text,
  Stack,
  Paper,
  Group,
  Badge,
  Box,
  Skeleton,
  TextInput,
  Tree,
  ScrollArea,
  Tooltip,
  Collapse,
  UnstyledButton,
  ActionIcon,
} from "@mantine/core";
import {
  IconSearch,
  IconFolder,
  IconFolderOpen,
  IconFileCode,
  IconFile,
  IconChevronRight,
  IconChevronDown,
} from "@tabler/icons-react";
import ErrorState from "../components/ErrorState";

interface TreeNode {
  name: string;
  type: "file" | "directory";
  description?: string;
  size?: string;
  importance?: string;
  children?: TreeNode[];
}

const importanceColors: Record<string, string> = {
  critical: "red",
  high: "orange",
  medium: "blue",
  low: "gray",
};

function TreeNodeComponent({
  node,
  depth = 0,
  filter,
}: {
  node: TreeNode;
  depth?: number;
  filter: string;
}) {
  const [opened, setOpened] = useState(depth < 2);

  const matchesFilter = (n: TreeNode): boolean => {
    if (!filter) return true;
    const f = filter.toLowerCase();
    if (n.name.toLowerCase().includes(f)) return true;
    if (n.description?.toLowerCase().includes(f)) return true;
    return (n.children || []).some(matchesFilter);
  };

  if (filter && !matchesFilter(node)) return null;

  const isDir = node.type === "directory";
  const hasChildren = isDir && node.children && node.children.length > 0;

  return (
    <Box>
      <UnstyledButton
        onClick={() => isDir && setOpened(!opened)}
        style={{
          display: "block",
          width: "100%",
          padding: "6px 8px",
          paddingLeft: depth * 20 + 8,
          borderRadius: 6,
          cursor: isDir ? "pointer" : "default",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background =
            "var(--mantine-color-default-hover)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = "transparent";
        }}
      >
        <Group gap={6}>
          {isDir ? (
            hasChildren ? (
              opened ? (
                <IconChevronDown size={14} />
              ) : (
                <IconChevronRight size={14} />
              )
            ) : (
              <Box w={14} />
            )
          ) : (
            <Box w={14} />
          )}

          {isDir ? (
            opened ? (
              <IconFolderOpen size={18} color="var(--mantine-color-yellow-6)" />
            ) : (
              <IconFolder size={18} color="var(--mantine-color-yellow-6)" />
            )
          ) : (
            <IconFileCode size={18} color="var(--mantine-color-blue-6)" />
          )}

          <Text
            size="sm"
            fw={isDir ? 600 : 400}
            style={{ fontFamily: "monospace" }}
          >
            {node.name}
          </Text>

          {node.size && (
            <Text size="xs" c="dimmed">
              {node.size}
            </Text>
          )}

          {node.importance && node.importance !== "low" && (
            <Badge
              size="xs"
              color={importanceColors[node.importance] || "gray"}
              variant="light"
            >
              {node.importance}
            </Badge>
          )}

          {node.description && (
            <Text size="xs" c="dimmed" lineClamp={1} style={{ flex: 1 }}>
              {node.description}
            </Text>
          )}
        </Group>
      </UnstyledButton>

      {isDir && hasChildren && (
        <Collapse in={opened || (!!filter && matchesFilter(node))}>
          {node.children!.map((child, i) => (
            <TreeNodeComponent
              key={`${child.name}-${i}`}
              node={child}
              depth={depth + 1}
              filter={filter}
            />
          ))}
        </Collapse>
      )}
    </Box>
  );
}

export default function SourceTreePage() {
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setError(null);
    fetch("/api/tree")
      .then((r) => r.json())
      .then(setTree)
      .catch((err) => { console.error(err); setError("加载源码目录失败"); });
  };

  useEffect(loadData, []);

  if (error) return <ErrorState message={error} onRetry={loadData} />;

  if (!tree) {
    return (
      <Stack>
        <Skeleton height={30} width="40%" />
        <Skeleton height={600} />
      </Stack>
    );
  }

  // 统计文件和目录数量
  const countNodes = (node: TreeNode): { files: number; dirs: number } => {
    let files = 0;
    let dirs = 0;
    if (node.type === "file") {
      files = 1;
    } else {
      dirs = 1;
      (node.children || []).forEach((child) => {
        const c = countNodes(child);
        files += c.files;
        dirs += c.dirs;
      });
    }
    return { files, dirs };
  };

  const stats = countNodes(tree);

  return (
    <Stack gap="xl">
      <Box>
        <Title order={1}>源码目录结构</Title>
        <Text c="dimmed">
          Claude Code 项目的源码目录浏览，展示关键文件和模块组织
        </Text>
      </Box>

      <Group>
        <Badge size="lg" variant="light">
          📁 {stats.dirs} 个目录
        </Badge>
        <Badge size="lg" variant="light">
          📄 {stats.files} 个文件
        </Badge>
      </Group>

      <TextInput
        placeholder="搜索文件或目录..."
        leftSection={<IconSearch size={16} />}
        value={filter}
        onChange={(e) => setFilter(e.currentTarget.value)}
        style={{ maxWidth: 400 }}
      />

      <Paper withBorder p="md" style={{ maxHeight: "calc(100vh - 320px)" }}>
        <ScrollArea style={{ height: "calc(100vh - 340px)" }}>
          <TreeNodeComponent node={tree} filter={filter} />
        </ScrollArea>
      </Paper>
    </Stack>
  );
}
