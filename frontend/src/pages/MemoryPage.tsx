import { useState, useEffect } from "react";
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
  SimpleGrid,
  Card,
  ThemeIcon,
  Code,
  Blockquote,
  List,
  Timeline,
  Table,
  Accordion,
} from "@mantine/core";
import {
  IconBrain,
  IconFileText,
  IconSettings,
  IconDatabase,
  IconLayersIntersect,
  IconCategory,
  IconCheck,
  IconArrowRight,
  IconClock,
  IconBulb,
  IconShield,
} from "@tabler/icons-react";
import { CodeHighlight } from "@mantine/code-highlight";
import ErrorState from "../components/ErrorState";

interface MemoryLayer {
  id: string;
  name: string;
  description: string;
  persistence: string;
  lifetime: string;
  examples: string[];
  keyInsight: string;
}

interface MemoryType {
  type: string;
  name: string;
  description: string;
  whenToSave: string;
  howToUse: string;
  fileExample: string;
  contentExample: string;
  antiPatterns: string[];
}

interface MemoryPattern {
  id: string;
  name: string;
  description: string;
  why: string;
  example: string;
}

interface ClaudeMdLevel {
  level: number;
  path: string;
  scope: string;
  description: string;
  priority: string;
}

interface CacheLayer {
  layer: string;
  tokens: string;
  cacheable: boolean;
  changeFrequency: string;
}

interface Strategy {
  name: string;
  description: string;
  impact: string;
}

interface MemoryData {
  overview: {
    title: string;
    description: string;
    stats: { label: string; value: string; icon: string }[];
  };
  memoryLayers: MemoryLayer[];
  memoryTypes: MemoryType[];
  claudeMdSystem: {
    title: string;
    description: string;
    hierarchy: ClaudeMdLevel[];
    loadingStrategy: string;
    bestPractices: string[];
  };
  settingsSystem: {
    title: string;
    description: string;
    configs: { file: string; scope: string; content: string }[];
    exampleConfig: string;
  };
  contextManagement: {
    title: string;
    description: string;
    strategies: Strategy[];
    cacheBreakdown: CacheLayer[];
  };
  memoryPatterns: MemoryPattern[];
}

const iconMap: Record<string, React.FC<{ size?: number; stroke?: number }>> = {
  layers: IconLayersIntersect,
  category: IconCategory,
  database: IconDatabase,
  settings: IconSettings,
};

const typeColors: Record<string, string> = {
  user: "blue",
  feedback: "orange",
  project: "green",
  reference: "violet",
};

const typeIcons: Record<string, React.FC<{ size?: number }>> = {
  user: IconBrain,
  feedback: IconBulb,
  project: IconClock,
  reference: IconDatabase,
};

const persistenceColors: Record<string, string> = {
  "代码内置": "gray",
  "文件系统": "blue",
  "内存": "orange",
};

function LayerCard({ layer }: { layer: MemoryLayer }) {
  return (
    <Paper p="xl" radius="md" withBorder>
      <Group mb="md">
        <ThemeIcon size={44} radius="md" variant="light" color="blue">
          <IconLayersIntersect size={24} />
        </ThemeIcon>
        <Box style={{ flex: 1 }}>
          <Group>
            <Text fw={700} size="lg">{layer.name}</Text>
            <Badge color={persistenceColors[layer.persistence] || "gray"}>
              {layer.persistence}
            </Badge>
            <Badge variant="outline" leftSection={<IconClock size={12} />}>
              {layer.lifetime}
            </Badge>
          </Group>
          <Text size="sm" c="dimmed" mt={4}>{layer.description}</Text>
        </Box>
      </Group>

      <Title order={5} mb="sm">典型场景</Title>
      <List spacing="xs" mb="md">
        {layer.examples.map((ex, i) => (
          <List.Item key={i} icon={<IconArrowRight size={14} />}>
            <Text size="sm">{ex}</Text>
          </List.Item>
        ))}
      </List>

      <Blockquote color="blue">
        <Text size="sm"><strong>核心洞察：</strong>{layer.keyInsight}</Text>
      </Blockquote>
    </Paper>
  );
}

function TypeCard({ memType }: { memType: MemoryType }) {
  const Icon = typeIcons[memType.type] || IconBrain;
  const color = typeColors[memType.type] || "gray";

  return (
    <Paper p="xl" radius="md" withBorder>
      <Group mb="md">
        <ThemeIcon size={40} radius="md" variant="light" color={color}>
          <Icon size={22} />
        </ThemeIcon>
        <Box>
          <Text fw={700} size="lg">{memType.name}</Text>
          <Badge size="sm" color={color}>{memType.type}</Badge>
        </Box>
      </Group>
      <Text mb="md" size="sm">{memType.description}</Text>

      <SimpleGrid cols={{ base: 1, md: 2 }} mb="md">
        <Card padding="sm" withBorder>
          <Text size="xs" c="dimmed" mb={4}>何时保存</Text>
          <Text size="sm">{memType.whenToSave}</Text>
        </Card>
        <Card padding="sm" withBorder>
          <Text size="xs" c="dimmed" mb={4}>如何使用</Text>
          <Text size="sm">{memType.howToUse}</Text>
        </Card>
      </SimpleGrid>

      <Title order={5} mb="sm">文件示例：{memType.fileExample}</Title>
      <CodeHighlight code={memType.contentExample} language="markdown" mb="md" />

      <Title order={5} mb="sm">反模式</Title>
      <List spacing="xs">
        {memType.antiPatterns.map((ap, i) => (
          <List.Item key={i} icon={<IconShield size={14} />}>
            <Text size="sm">{ap}</Text>
          </List.Item>
        ))}
      </List>
    </Paper>
  );
}

function PatternCard({ pattern }: { pattern: MemoryPattern }) {
  return (
    <Paper p="xl" radius="md" withBorder>
      <Title order={3} mb="md">{pattern.name}</Title>
      <Text mb="md">{pattern.description}</Text>
      <Blockquote color="green" mb="md">
        <Text size="sm"><strong>为什么重要：</strong>{pattern.why}</Text>
      </Blockquote>
      <Title order={5} mb="sm">示例</Title>
      <CodeHighlight code={pattern.example} language="markdown" />
    </Paper>
  );
}

export default function MemoryPage() {
  const [data, setData] = useState<MemoryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setError(null);
    fetch("/api/memory")
      .then((r) => r.json())
      .then(setData)
      .catch((err) => { console.error(err); setError("加载 Memory 数据失败"); });
  };

  useEffect(loadData, []);

  if (error) return <ErrorState message={error} onRetry={loadData} />;

  if (!data) {
    return (
      <Stack>
        <Skeleton height={30} width="40%" />
        <Skeleton height={600} />
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      <Box>
        <Title order={1}>{data.overview.title}</Title>
        <Text c="dimmed" size="lg" maw={800}>{data.overview.description}</Text>
      </Box>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
        {data.overview.stats.map((stat) => {
          const Icon = iconMap[stat.icon] || IconBrain;
          return (
            <Card key={stat.label} padding="lg" radius="md" withBorder>
              <Group>
                <ThemeIcon size={48} radius="md" variant="light" color="blue">
                  <Icon size={24} stroke={1.5} />
                </ThemeIcon>
                <Box>
                  <Text size="sm" c="dimmed">{stat.label}</Text>
                  <Text fw={700} size="xl">{stat.value}</Text>
                </Box>
              </Group>
            </Card>
          );
        })}
      </SimpleGrid>

      <Tabs defaultValue="layers">
        <Tabs.List>
          <Tabs.Tab value="layers" leftSection={<IconLayersIntersect size={16} />}>
            记忆层次
          </Tabs.Tab>
          <Tabs.Tab value="types" leftSection={<IconCategory size={16} />}>
            记忆类型
          </Tabs.Tab>
          <Tabs.Tab value="claude-md" leftSection={<IconFileText size={16} />}>
            CLAUDE.md 系统
          </Tabs.Tab>
          <Tabs.Tab value="context" leftSection={<IconDatabase size={16} />}>
            上下文管理
          </Tabs.Tab>
          <Tabs.Tab value="patterns" leftSection={<IconBulb size={16} />}>
            设计模式
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="layers" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-blue-light)">
              <Text size="sm">
                Claude Code 的记忆系统分为 4 层，从永久的系统提示词到临时的会话状态，每层有不同的持久化机制和生命周期。这种分层设计让 AI 在不同时间尺度上都能保持有效的上下文理解。
              </Text>
            </Paper>
            {data.memoryLayers.map((layer) => (
              <LayerCard key={layer.id} layer={layer} />
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="types" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-orange-light)">
              <Text size="sm">
                自动记忆系统支持 4 种记忆类型，每种类型服务于不同的目的。正确区分记忆类型是高效记忆管理的关键——不是所有信息都值得记住，也不是所有记忆都应该以相同方式存储。
              </Text>
            </Paper>
            {data.memoryTypes.map((memType) => (
              <TypeCard key={memType.type} memType={memType} />
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="claude-md" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">{data.claudeMdSystem.title}</Title>
              <Text mb="xl">{data.claudeMdSystem.description}</Text>

              <Title order={4} mb="md">加载层次</Title>
              <Timeline active={3} bulletSize={24} mb="xl">
                {data.claudeMdSystem.hierarchy.map((level) => (
                  <Timeline.Item
                    key={level.level}
                    bullet={<Text size="xs" fw={700}>{level.level}</Text>}
                    title={
                      <Group>
                        <Code style={{ fontSize: 13 }}>{level.path}</Code>
                        <Badge size="xs">{level.scope}</Badge>
                        <Badge size="xs" variant="outline">优先级：{level.priority}</Badge>
                      </Group>
                    }
                  >
                    <Text size="sm" c="dimmed">{level.description}</Text>
                  </Timeline.Item>
                ))}
              </Timeline>

              <Blockquote color="blue" mb="xl">
                <Text size="sm">{data.claudeMdSystem.loadingStrategy}</Text>
              </Blockquote>

              <Title order={4} mb="sm">最佳实践</Title>
              <List spacing="xs">
                {data.claudeMdSystem.bestPractices.map((bp, i) => (
                  <List.Item key={i} icon={<IconCheck size={14} />}>
                    <Text size="sm">{bp}</Text>
                  </List.Item>
                ))}
              </List>
            </Paper>

            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">{data.settingsSystem.title}</Title>
              <Text mb="xl">{data.settingsSystem.description}</Text>

              <SimpleGrid cols={{ base: 1, md: 3 }} mb="xl">
                {data.settingsSystem.configs.map((cfg, i) => (
                  <Card key={i} padding="md" withBorder>
                    <Group mb="xs">
                      <Badge>{cfg.scope}</Badge>
                    </Group>
                    <Code style={{ fontSize: 12 }} mb="xs">{cfg.file}</Code>
                    <Text size="sm" c="dimmed">{cfg.content}</Text>
                  </Card>
                ))}
              </SimpleGrid>

              <Title order={5} mb="sm">配置示例</Title>
              <CodeHighlight code={data.settingsSystem.exampleConfig} language="json" />
            </Paper>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="context" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">{data.contextManagement.title}</Title>
              <Text mb="xl">{data.contextManagement.description}</Text>

              <Title order={4} mb="md">核心策略</Title>
              <Stack gap="md" mb="xl">
                {data.contextManagement.strategies.map((strategy, i) => (
                  <Card key={i} padding="md" withBorder>
                    <Group mb="xs">
                      <IconArrowRight size={16} />
                      <Text fw={700}>{strategy.name}</Text>
                    </Group>
                    <Text size="sm" mb="xs">{strategy.description}</Text>
                    <Badge size="xs" color="green" variant="light">
                      影响：{strategy.impact}
                    </Badge>
                  </Card>
                ))}
              </Stack>

              <Title order={4} mb="md">上下文预算分配</Title>
              <Table striped highlightOnHover mb="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>层次</Table.Th>
                    <Table.Th>Token 占用</Table.Th>
                    <Table.Th>可缓存</Table.Th>
                    <Table.Th>变化频率</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data.contextManagement.cacheBreakdown.map((layer, i) => (
                    <Table.Tr key={i}>
                      <Table.Td><Text fw={600}>{layer.layer}</Text></Table.Td>
                      <Table.Td>{layer.tokens}</Table.Td>
                      <Table.Td>
                        <Badge size="xs" color={layer.cacheable ? "green" : "gray"}>
                          {layer.cacheable ? "是" : "否"}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{layer.changeFrequency}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="patterns" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-green-light)">
              <Text size="sm">
                Claude Code 的记忆系统遵循一系列经过验证的设计模式。这些模式解决了跨会话知识持久化的核心挑战：信息过载、记忆衰减、边界管理等。
              </Text>
            </Paper>
            {data.memoryPatterns.map((pattern) => (
              <PatternCard key={pattern.id} pattern={pattern} />
            ))}
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
