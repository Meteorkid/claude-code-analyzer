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
  Blockquote,
  List,
  Table,
  Progress,
} from "@mantine/core";
import {
  IconDatabase,
  IconRefresh,
  IconStack2,
  IconArrowsMinimize,
  IconLayersIntersect,
  IconCheck,
  IconArrowRight,
  IconBulb,
  IconClock,
} from "@tabler/icons-react";
import { CodeHighlight } from "@mantine/code-highlight";
import ErrorState from "../components/ErrorState";

interface Zone {
  name: string;
  tokens: string;
  content: string;
  cacheStrategy: string;
  changeFrequency: string;
  color: string;
}

interface CacheStep {
  step: string;
  description: string;
  code: string;
}

interface CompressionStrategy {
  name: string;
  description: string;
  when: string;
  tradeoff: string;
  code: string;
}

interface PromptSection {
  name: string;
  tokens: string;
  description: string;
  cacheable: boolean;
}

interface AdvancedTopic {
  title: string;
  description: string;
  keyInsight: string;
}

interface TokenBudgetItem {
  label: string;
  tokens: number;
  color: string;
}

interface ContextData {
  overview: {
    title: string;
    description: string;
    stats: { label: string; value: string; icon: string }[];
  };
  tokenBudget: TokenBudgetItem[];
  contextArchitecture: {
    title: string;
    description: string;
    zones: Zone[];
  };
  promptCaching: {
    title: string;
    description: string;
    howItWorks: CacheStep[];
    ttl: string;
    minTokens: string;
    costBenefit: string;
  };
  compressionStrategies: {
    title: string;
    description: string;
    strategies: CompressionStrategy[];
  };
  systemPromptStructure: {
    title: string;
    description: string;
    sections: PromptSection[];
  };
  advancedTopics: AdvancedTopic[];
}

const iconMap: Record<string, React.FC<{ size?: number; stroke?: number }>> = {
  window: IconStack2,
  layers: IconLayersIntersect,
  cache: IconRefresh,
  compress: IconArrowsMinimize,
};

const zoneColors: Record<string, string> = {
  red: "red",
  orange: "orange",
  blue: "blue",
  gray: "gray",
};

function ZoneCard({ zone }: { zone: Zone }) {
  return (
    <Card padding="lg" radius="md" withBorder>
      <Group mb="md">
        <ThemeIcon size={36} radius="md" variant="light" color={zoneColors[zone.color] || "blue"}>
          <IconDatabase size={20} />
        </ThemeIcon>
        <Box style={{ flex: 1 }}>
          <Text fw={700}>{zone.name}</Text>
          <Badge size="xs" variant="light">{zone.tokens}</Badge>
        </Box>
      </Group>
      <Text size="sm" mb="xs">{zone.content}</Text>
      <Group gap="xs" mb="xs">
        <Badge size="xs" color="green">{zone.cacheStrategy}</Badge>
      </Group>
      <Text size="xs" c="dimmed">变化频率：{zone.changeFrequency}</Text>
    </Card>
  );
}

function CacheStepCard({ step, index }: { step: CacheStep; index: number }) {
  return (
    <Paper p="lg" radius="md" withBorder>
      <Group mb="md">
        <ThemeIcon size={32} radius="xl" variant="filled" color="blue">
          <Text size="sm" fw={700}>{index + 1}</Text>
        </ThemeIcon>
        <Text fw={700}>{step.step}</Text>
      </Group>
      <Text size="sm" mb="md">{step.description}</Text>
      <CodeHighlight code={step.code} language="typescript" />
    </Paper>
  );
}

function StrategyCard({ strategy }: { strategy: CompressionStrategy }) {
  return (
    <Paper p="xl" radius="md" withBorder>
      <Group mb="md">
        <IconArrowsMinimize size={20} />
        <Text fw={700} size="lg">{strategy.name}</Text>
      </Group>
      <Text mb="md" size="sm">{strategy.description}</Text>
      <SimpleGrid cols={{ base: 1, md: 2 }} mb="md">
        <Card padding="sm" withBorder>
          <Text size="xs" c="dimmed" mb={4}>触发条件</Text>
          <Text size="sm">{strategy.when}</Text>
        </Card>
        <Card padding="sm" withBorder>
          <Text size="xs" c="dimmed" mb={4}>权衡</Text>
          <Text size="sm">{strategy.tradeoff}</Text>
        </Card>
      </SimpleGrid>
      <CodeHighlight code={strategy.code} language="typescript" />
    </Paper>
  );
}

export default function ContextPage() {
  const [data, setData] = useState<ContextData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setError(null);
    fetch("/api/context")
      .then((r) => r.json())
      .then(setData)
      .catch((err) => { console.error(err); setError("加载上下文数据失败"); });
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

  const sectionTotal = data.systemPromptStructure.sections.reduce((sum, s) => {
    const num = parseInt(s.tokens.replace(/[^0-9]/g, ""));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  return (
    <Stack gap="xl">
      <Box>
        <Title order={1}>{data.overview.title}</Title>
        <Text c="dimmed" size="lg" maw={800}>{data.overview.description}</Text>
      </Box>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
        {data.overview.stats.map((stat) => {
          const Icon = iconMap[stat.icon] || IconDatabase;
          return (
            <Card key={stat.label} padding="lg" radius="md" withBorder>
              <Group>
                <ThemeIcon size={48} radius="md" variant="light" color="teal">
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

      <Tabs defaultValue="architecture">
        <Tabs.List>
          <Tabs.Tab value="architecture" leftSection={<IconStack2 size={16} />}>
            空间分配
          </Tabs.Tab>
          <Tabs.Tab value="caching" leftSection={<IconRefresh size={16} />}>
            Prompt Caching
          </Tabs.Tab>
          <Tabs.Tab value="compression" leftSection={<IconArrowsMinimize size={16} />}>
            压缩策略
          </Tabs.Tab>
          <Tabs.Tab value="prompt-structure" leftSection={<IconLayersIntersect size={16} />}>
            系统提示词结构
          </Tabs.Tab>
          <Tabs.Tab value="advanced" leftSection={<IconBulb size={16} />}>
            高级主题
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="architecture" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-teal-light)">
              <Text size="sm">{data.contextArchitecture.description}</Text>
            </Paper>
            <SimpleGrid cols={{ base: 1, md: 2 }}>
              {data.contextArchitecture.zones.map((zone, i) => (
                <ZoneCard key={i} zone={zone} />
              ))}
            </SimpleGrid>

            <Paper p="xl" radius="md" withBorder>
              <Title order={4} mb="md">200K Token 预算可视化</Title>
              <Stack gap="sm">
                {data.tokenBudget.map((item, i) => {
                  const totalTokens = data.tokenBudget.reduce((sum, b) => sum + b.tokens, 0);
                  const pct = Math.round((item.tokens / totalTokens) * 100);
                  return (
                    <Box key={i}>
                      <Group justify="space-between" mb={4}>
                        <Text size="sm" fw={600}>{item.label}</Text>
                        <Text size="sm">~{item.tokens}K tokens ({pct}%)</Text>
                      </Group>
                      <Progress value={pct} color={item.color} size="lg" />
                    </Box>
                  );
                })}
              </Stack>
            </Paper>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="caching" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">{data.promptCaching.title}</Title>
              <Text mb="xl">{data.promptCaching.description}</Text>

              <Title order={4} mb="md">工作流程</Title>
              <Stack gap="md" mb="xl">
                {data.promptCaching.howItWorks.map((step, i) => (
                  <CacheStepCard key={i} step={step} index={i} />
                ))}
              </Stack>

              <SimpleGrid cols={{ base: 1, md: 3 }} mb="md">
                <Card padding="md" withBorder>
                  <Text size="xs" c="dimmed">缓存 TTL</Text>
                  <Text fw={600}>{data.promptCaching.ttl}</Text>
                </Card>
                <Card padding="md" withBorder>
                  <Text size="xs" c="dimmed">最小 Token 要求</Text>
                  <Text fw={600}>{data.promptCaching.minTokens}</Text>
                </Card>
                <Card padding="md" withBorder>
                  <Text size="xs" c="dimmed">成本效益</Text>
                  <Text fw={600}>{data.promptCaching.costBenefit}</Text>
                </Card>
              </SimpleGrid>
            </Paper>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="compression" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-orange-light)">
              <Text size="sm">{data.compressionStrategies.description}</Text>
            </Paper>
            {data.compressionStrategies.strategies.map((strategy, i) => (
              <StrategyCard key={i} strategy={strategy} />
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="prompt-structure" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={2} mb="md">{data.systemPromptStructure.title}</Title>
              <Text mb="xl">{data.systemPromptStructure.description}</Text>

              <Table striped highlightOnHover mb="xl">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>段落</Table.Th>
                    <Table.Th>Token 占用</Table.Th>
                    <Table.Th>说明</Table.Th>
                    <Table.Th>可缓存</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data.systemPromptStructure.sections.map((section, i) => (
                    <Table.Tr key={i}>
                      <Table.Td><Text fw={600}>{section.name}</Text></Table.Td>
                      <Table.Td><Badge variant="light">{section.tokens}</Badge></Table.Td>
                      <Table.Td><Text size="sm">{section.description}</Text></Table.Td>
                      <Table.Td>
                        <Badge size="xs" color={section.cacheable ? "green" : "gray"}>
                          {section.cacheable ? "是" : "否"}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              <Title order={4} mb="md">Token 分布</Title>
              <Progress.Root size="xl" mb="md">
                {data.systemPromptStructure.sections.map((section, i) => {
                  const num = parseInt(section.tokens.replace(/[^0-9]/g, ""));
                  const pct = isNaN(num) ? 5 : Math.round((num / sectionTotal) * 100);
                  const colors = ["red", "orange", "yellow", "green", "teal", "blue", "violet"];
                  return (
                    <Progress.Section key={i} value={pct} color={colors[i % colors.length]}>
                      <Progress.Label>{pct}%</Progress.Label>
                    </Progress.Section>
                  );
                })}
              </Progress.Root>
              <Group gap="xs">
                {data.systemPromptStructure.sections.map((section, i) => {
                  const colors = ["red", "orange", "yellow", "green", "teal", "blue", "violet"];
                  return (
                    <Badge key={i} size="xs" variant="dot" color={colors[i % colors.length]}>
                      {section.name}
                    </Badge>
                  );
                })}
              </Group>
            </Paper>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="advanced" pt="xl">
          <Stack>
            <Paper p="md" radius="md" bg="var(--mantine-color-violet-light)">
              <Text size="sm">
                上下文管理的进阶话题：缓存失效、多会话共享、Token 估算等。这些细节决定了系统在真实场景中的表现。
              </Text>
            </Paper>
            {data.advancedTopics.map((topic, i) => (
              <Paper key={i} p="xl" radius="md" withBorder>
                <Group mb="md">
                  <IconBulb size={20} />
                  <Title order={3}>{topic.title}</Title>
                </Group>
                <Text mb="md">{topic.description}</Text>
                <Blockquote color="violet">
                  <Text size="sm"><strong>核心洞察：</strong>{topic.keyInsight}</Text>
                </Blockquote>
              </Paper>
            ))}
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
