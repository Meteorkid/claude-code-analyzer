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
  Accordion,
  ScrollArea,
  Divider,
  Blockquote,
  List,
  Timeline,
} from "@mantine/core";
import {
  IconLayersIntersect,
  IconTools,
  IconRefresh,
  IconShield,
  IconDatabase,
  IconMessageCode,
  IconBulb,
  IconCheck,
  IconArrowRight,
  IconClock,
  IconStack2,
} from "@tabler/icons-react";
import { CodeHighlight } from "@mantine/code-highlight";
import ErrorState from "../components/ErrorState";

interface PromptSection {
  title: string;
  purpose: string;
  example: string;
  analysis: string;
}

interface PromptTechnique {
  technique: string;
  description: string;
  example: string;
  why: string;
}

interface PromptLayer {
  id: string;
  name: string;
  position: number;
  priority: string;
  lifetime: string;
  description: string;
  content: {
    sections: PromptSection[];
  };
  promptTechniques: PromptTechnique[];
}

interface PromptPattern {
  id: string;
  name: string;
  category: string;
  description: string;
  howItWorks: string[];
  keyInsight: string;
  promptExample: string;
}

interface ToolPromptDesign {
  tool: string;
  category: string;
  description: string;
  keyDesignPoints: {
    point: string;
    detail: string;
    impact: string;
  }[];
  promptSnippet: string;
}

interface PromptsData {
  overview: {
    title: string;
    description: string;
    stats: { label: string; value: string; icon: string }[];
  };
  promptLayers: PromptLayer[];
  promptPatterns: PromptPattern[];
  toolPromptDesign: ToolPromptDesign[];
  cachingStrategy: {
    title: string;
    description: string;
    layers: {
      name: string;
      content: string;
      ttl: string;
      changeFrequency: string;
      cacheHitRate: string;
    }[];
    implementation: {
      description: string;
      example: string;
      notes: string[];
    };
  };
  permissionPromptDesign: {
    title: string;
    description: string;
    patterns: {
      pattern: string;
      description: string;
      example: string;
      design: string;
    }[];
  };
  subAgentPromptDesign: {
    title: string;
    description: string;
    patterns: {
      agentType: string;
      promptStrategy: string;
      keyInstructions: string[];
      example: string;
    }[];
  };
}

const iconMap: Record<string, React.FC<{ size?: number; stroke?: number }>> = {
  layers: IconLayersIntersect,
  tools: IconTools,
  cache: IconRefresh,
  window: IconStack2,
};

const priorityColors: Record<string, string> = {
  "最高": "red",
  "高": "orange",
  "中高": "yellow",
  "中": "blue",
};

function LayerCard({ layer }: { layer: PromptLayer }) {
  return (
    <Paper p="xl" radius="md" withBorder>
      <Group mb="md">
        <ThemeIcon size={44} radius="md" variant="light" color="violet">
          <IconLayersIntersect size={24} />
        </ThemeIcon>
        <Box style={{ flex: 1 }}>
          <Group>
            <Text fw={700} size="lg">
              第 {layer.position} 层：{layer.name}
            </Text>
            <Badge color={priorityColors[layer.priority] || "blue"}>
              优先级：{layer.priority}
            </Badge>
            <Badge variant="outline" leftSection={<IconClock size={12} />}>
              {layer.lifetime}
            </Badge>
          </Group>
          <Text size="sm" c="dimmed" mt={4}>
            {layer.description}
          </Text>
        </Box>
      </Group>

      <Accordion variant="separated">
        {layer.content.sections.map((section, i) => (
          <Accordion.Item key={i} value={`section-${i}`}>
            <Accordion.Control>
              <Group>
                <Text fw={600}>{section.title}</Text>
                <Badge size="xs" variant="light">
                  {section.purpose}
                </Badge>
              </Group>
            </Accordion.Control>
            <Accordion.Panel>
              <Stack>
                <CodeHighlight code={section.example} language="markdown" />
                <Blockquote color="blue">
                  <Text size="sm">{section.analysis}</Text>
                </Blockquote>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>

      {layer.promptTechniques.length > 0 && (
        <Box mt="lg">
          <Title order={5} mb="sm">
            Prompt 技巧
          </Title>
          <SimpleGrid cols={{ base: 1, md: 2 }}>
            {layer.promptTechniques.map((tech, i) => (
              <Card key={i} padding="md" withBorder bg="var(--mantine-color-violet-light)">
                <Group mb="xs">
                  <IconBulb size={16} />
                  <Text fw={600} size="sm">
                    {tech.technique}
                  </Text>
                </Group>
                <Text size="sm" mb="xs">
                  {tech.description}
                </Text>
                <CodeHighlight code={tech.example} language="markdown" />
                <Text size="xs" c="dimmed" mt="xs">
                  为什么有效：{tech.why}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </Box>
      )}
    </Paper>
  );
}

function PatternCard({ pattern }: { pattern: PromptPattern }) {
  return (
    <Paper p="xl" radius="md" withBorder>
      <Group mb="md">
        <Badge size="lg">{pattern.category}</Badge>
        <Title order={3}>{pattern.name}</Title>
      </Group>
      <Text mb="md">{pattern.description}</Text>

      <Title order={5} mb="sm">
        工作机制
      </Title>
      <List spacing="xs" mb="md">
        {pattern.howItWorks.map((step, i) => (
          <List.Item key={i} icon={<IconCheck size={14} />}>
            <Text size="sm">{step}</Text>
          </List.Item>
        ))}
      </List>

      <Blockquote color="green" mb="md">
        <Text size="sm">
          <strong>核心洞察：</strong>
          {pattern.keyInsight}
        </Text>
      </Blockquote>

      <Title order={5} mb="sm">
        Prompt 示例
      </Title>
      <CodeHighlight code={pattern.promptExample} language="markdown" />
    </Paper>
  );
}

function ToolPromptCard({ tool }: { tool: ToolPromptDesign }) {
  return (
    <Paper p="xl" radius="md" withBorder>
      <Group mb="md">
        <ThemeIcon size={40} radius="md" variant="light" color="orange">
          <IconTools size={22} />
        </ThemeIcon>
        <Box>
          <Text fw={700} size="lg">
            {tool.tool}
          </Text>
          <Badge size="sm" variant="light">
            {tool.category}
          </Badge>
        </Box>
      </Group>
      <Text mb="md" size="sm">
        {tool.description}
      </Text>

      <Title order={5} mb="sm">
        关键设计要点
      </Title>
      <Stack gap="sm" mb="md">
        {tool.keyDesignPoints.map((point, i) => (
          <Card key={i} padding="sm" withBorder>
            <Group mb={4}>
              <IconArrowRight size={14} />
              <Text fw={600} size="sm">
                {point.point}
              </Text>
            </Group>
            <Text size="xs" c="dimmed" mb={4}>
              {point.detail}
            </Text>
            <Badge size="xs" color="green" variant="light">
              影响：{point.impact}
            </Badge>
          </Card>
        ))}
      </Stack>

      <Title order={5} mb="sm">
        Prompt 片段
      </Title>
      <Box style={{ maxHeight: 200, overflow: "auto" }}>
        <CodeHighlight code={tool.promptSnippet} language="markdown" />
      </Box>
    </Paper>
  );
}

export default function PromptsPage() {
  const [data, setData] = useState<PromptsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setError(null);
    fetch("/api/prompts")
      .then((r) => r.json())
      .then(setData)
      .catch((err) => { console.error(err); setError("加载提示词数据失败"); });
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
        <Text c="dimmed" size="lg" maw={800}>
          {data.overview.description}
        </Text>
      </Box>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
        {data.overview.stats.map((stat) => {
          const Icon = iconMap[stat.icon] || IconMessageCode;
          return (
            <Card key={stat.label} padding="lg" radius="md" withBorder>
              <Group>
                <ThemeIcon size={48} radius="md" variant="light" color="violet">
                  <Icon size={24} stroke={1.5} />
                </ThemeIcon>
                <Box>
                  <Text size="sm" c="dimmed">
                    {stat.label}
                  </Text>
                  <Text fw={700} size="xl">
                    {stat.value}
                  </Text>
                </Box>
              </Group>
            </Card>
          );
        })}
      </SimpleGrid>

      <Tabs defaultValue="layers">
        <Tabs.List>
          <Tabs.Tab value="layers" leftSection={<IconLayersIntersect size={16} />}>
            提示词层次结构
          </Tabs.Tab>
          <Tabs.Tab value="patterns" leftSection={<IconRefresh size={16} />}>
            Prompt 设计模式
          </Tabs.Tab>
          <Tabs.Tab value="tools" leftSection={<IconTools size={16} />}>
            工具 Prompt 设计
          </Tabs.Tab>
          <Tabs.Tab value="caching" leftSection={<IconDatabase size={16} />}>
            缓存策略
          </Tabs.Tab>
          <Tabs.Tab value="permission" leftSection={<IconShield size={16} />}>
            权限与安全
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="layers" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-violet-light)">
              <Text size="sm">
                Claude Code 的系统提示词由 4 层组成，从基础身份定义到工具描述，每层都有不同的优先级和生命周期。这种分层设计确保了关键指令始终可见，同时允许灵活的项目级定制。
              </Text>
            </Paper>
            {data.promptLayers.map((layer) => (
              <LayerCard key={layer.id} layer={layer} />
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="patterns" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-green-light)">
              <Text size="sm">
                Claude Code 的 Prompt 设计遵循一系列成熟的模式，这些模式解决了 Agentic
                编程中的核心挑战：工具选择、安全约束、上下文管理、错误恢复等。
              </Text>
            </Paper>
            {data.promptPatterns.map((pattern) => (
              <PatternCard key={pattern.id} pattern={pattern} />
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="tools" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-orange-light)">
              <Text size="sm">
                每个工具的描述都是精心设计的 Prompt。工具描述不仅告诉模型「能做什么」，还告诉它「什么时候不该用」以及「怎么用最好」。工具描述的质量直接影响模型的工具选择准确性。
              </Text>
            </Paper>
            {data.toolPromptDesign.map((tool) => (
              <ToolPromptCard key={tool.tool} tool={tool} />
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="caching" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">
                {data.cachingStrategy.title}
              </Title>
              <Text mb="xl">{data.cachingStrategy.description}</Text>

              <Title order={4} mb="md">
                缓存层次
              </Title>
              <SimpleGrid cols={{ base: 1, md: 3 }} mb="xl">
                {data.cachingStrategy.layers.map((layer, i) => (
                  <Card key={i} padding="md" withBorder>
                    <Text fw={700} mb="xs">
                      {layer.name}
                    </Text>
                    <Text size="sm" c="dimmed" mb="xs">
                      {layer.content}
                    </Text>
                    <Group gap="xs">
                      <Badge size="xs" variant="light">
                        TTL: {layer.ttl}
                      </Badge>
                      <Badge size="xs" variant="light" color="green">
                        命中率: {layer.cacheHitRate}
                      </Badge>
                    </Group>
                    <Text size="xs" c="dimmed" mt="xs">
                      变化频率：{layer.changeFrequency}
                    </Text>
                  </Card>
                ))}
              </SimpleGrid>

              <Title order={4} mb="md">
                实现方式
              </Title>
              <Text size="sm" mb="md">
                {data.cachingStrategy.implementation.description}
              </Text>
              <CodeHighlight code={data.cachingStrategy.implementation.example} language="typescript" mb="md" />

              <Title order={5} mb="sm">
                注意事项
              </Title>
              <List spacing="xs">
                {data.cachingStrategy.implementation.notes.map((note, i) => (
                  <List.Item key={i} icon={<IconCheck size={14} />}>
                    <Text size="sm">{note}</Text>
                  </List.Item>
                ))}
              </List>
            </Paper>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="permission" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">
                {data.permissionPromptDesign.title}
              </Title>
              <Text mb="xl">{data.permissionPromptDesign.description}</Text>

              {data.permissionPromptDesign.patterns.map((pattern, i) => (
                <Paper key={i} p="lg" radius="md" withBorder mb="md">
                  <Group mb="md">
                    <ThemeIcon size={36} radius="md" variant="light" color="orange">
                      <IconShield size={20} />
                    </ThemeIcon>
                    <Box>
                      <Text fw={700}>{pattern.pattern}</Text>
                      <Text size="sm" c="dimmed">
                        {pattern.description}
                      </Text>
                    </Box>
                  </Group>
                  <CodeHighlight code={pattern.example} language="markdown" mb="sm" />
                  <Blockquote color="orange">
                    <Text size="sm">
                      <strong>设计意图：</strong>
                      {pattern.design}
                    </Text>
                  </Blockquote>
                </Paper>
              ))}
            </Paper>

            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">
                {data.subAgentPromptDesign.title}
              </Title>
              <Text mb="xl">{data.subAgentPromptDesign.description}</Text>

              {data.subAgentPromptDesign.patterns.map((pattern, i) => (
                <Paper key={i} p="lg" radius="md" withBorder mb="md">
                  <Group mb="md">
                    <Badge size="lg">{pattern.agentType}</Badge>
                    <Text fw={700}>{pattern.promptStrategy}</Text>
                  </Group>
                  <List spacing="xs" mb="md">
                    {pattern.keyInstructions.map((inst, j) => (
                      <List.Item key={j} icon={<IconCheck size={14} />}>
                        <Text size="sm">{inst}</Text>
                      </List.Item>
                    ))}
                  </List>
                  <CodeHighlight code={pattern.example} language="markdown" />
                </Paper>
              ))}
            </Paper>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
