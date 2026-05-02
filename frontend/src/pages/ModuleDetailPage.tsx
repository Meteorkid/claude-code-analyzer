import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Title,
  Text,
  Stack,
  Tabs,
  Paper,
  Group,
  Badge,
  Box,
  Code,
  List,
  ThemeIcon,
  Skeleton,
  Button,
  SimpleGrid,
  Card,
  Divider,
  ScrollArea,
  Blockquote,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconFileCode,
  IconClock,
  IconCheck,
  IconAlertTriangle,
  IconBulb,
  IconRefresh,
  IconHammer,
  IconDatabase,
  IconShield,
  IconPlug,
  IconGitBranch,
} from "@tabler/icons-react";
import { CodeHighlight } from "@mantine/code-highlight";
import ErrorState from "../components/ErrorState";

const iconMap: Record<string, React.FC<{ size?: number; stroke?: number }>> = {
  refresh: IconRefresh,
  hammer: IconHammer,
  database: IconDatabase,
  shield: IconShield,
  plug: IconPlug,
  "git-branch": IconGitBranch,
};

interface KeyFile {
  path: string;
  description: string;
}

interface Phase {
  name: string;
  description: string;
}

interface DesignDecision {
  title: string;
  description: string;
  tradeoff: string;
}

interface ModuleDetail {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  category: string;
  overview: string;
  architecture: {
    description: string;
    phases: Phase[];
  };
  keyFiles: KeyFile[];
  codeExample: string;
  designDecisions: DesignDecision[];
  toolCategories?: { name: string; tools: string[]; description: string }[];
  permissionLevels?: {
    level: string;
    description: string;
    allowed: string[];
    ask?: string[];
    denied: string[];
  }[];
  transportTypes?: { type: string; description: string; useCase: string }[];
  agentTypes?: {
    name: string;
    description: string;
    tools: string[];
    useCase: string;
  }[];
}

export default function ModuleDetailPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const [module, setModule] = useState<ModuleDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setError(null);
    fetch(`/api/modules/${moduleId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setModule(data);
      })
      .catch((err) => { console.error(err); setError("加载模块数据失败"); });
  };

  useEffect(loadData, [moduleId]);

  if (error) return <ErrorState message={error} onRetry={loadData} />;

  if (!module) {
    return (
      <Stack>
        <Skeleton height={30} width="40%" />
        <Skeleton height={400} />
      </Stack>
    );
  }

  const Icon = iconMap[module.icon] || IconRefresh;

  return (
    <Stack gap="xl">
      <Group>
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate("/modules")}
        >
          返回模块列表
        </Button>
      </Group>

      <Group>
        <ThemeIcon size={56} radius="md" variant="light">
          <Icon size={28} stroke={1.5} />
        </ThemeIcon>
        <Box>
          <Title order={1}>{module.name}</Title>
          <Text size="lg" c="dimmed">
            {module.subtitle}
          </Text>
        </Box>
      </Group>

      <Tabs defaultValue="overview">
        <Tabs.List>
          <Tabs.Tab value="overview">概览</Tabs.Tab>
          <Tabs.Tab value="architecture">架构设计</Tabs.Tab>
          <Tabs.Tab value="code">源码分析</Tabs.Tab>
          <Tabs.Tab value="decisions">设计决策</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="overview" pt="xl">
          <Paper p="xl" radius="md" withBorder>
            <Title order={3} mb="md">
              模块概述
            </Title>
            <Text size="md">{module.overview}</Text>
          </Paper>
        </Tabs.Panel>

        <Tabs.Panel value="architecture" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={3} mb="md">
                {module.architecture.description}
              </Title>
              <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
                {module.architecture.phases.map((phase, i) => (
                  <Card
                    key={i}
                    padding="md"
                    radius="md"
                    bg="var(--mantine-color-blue-light)"
                  >
                    <Group mb="xs">
                      <Badge size="lg" variant="filled" circle>
                        {i + 1}
                      </Badge>
                      <Text fw={700}>{phase.name}</Text>
                    </Group>
                    <Text size="sm">{phase.description}</Text>
                  </Card>
                ))}
              </SimpleGrid>
            </Paper>

            {module.toolCategories && (
              <Paper p="xl" radius="md" withBorder>
                <Title order={3} mb="md">
                  工具分类
                </Title>
                <SimpleGrid cols={{ base: 1, md: 2 }}>
                  {module.toolCategories.map((cat, i) => (
                    <Card key={i} padding="md" withBorder>
                      <Text fw={700} mb="xs">
                        {cat.name}
                      </Text>
                      <Text size="sm" c="dimmed" mb="sm">
                        {cat.description}
                      </Text>
                      <Group gap="xs">
                        {cat.tools.map((tool) => (
                          <Badge key={tool} size="sm" variant="light">
                            {tool}
                          </Badge>
                        ))}
                      </Group>
                    </Card>
                  ))}
                </SimpleGrid>
              </Paper>
            )}

            {module.permissionLevels && (
              <Paper p="xl" radius="md" withBorder>
                <Title order={3} mb="md">
                  权限级别
                </Title>
                <Stack>
                  {module.permissionLevels.map((level, i) => (
                    <Card key={i} padding="md" withBorder>
                      <Group mb="xs">
                        <Badge
                          color={
                            i === 0
                              ? "blue"
                              : i === 1
                              ? "green"
                              : "orange"
                          }
                        >
                          {level.level}
                        </Badge>
                      </Group>
                      <Text size="sm" mb="sm">
                        {level.description}
                      </Text>
                      <Group gap="xs">
                        {level.allowed.map((t) => (
                          <Badge
                            key={t}
                            size="xs"
                            color="green"
                            variant="light"
                          >
                            ✓ {t}
                          </Badge>
                        ))}
                        {(level.ask || []).map((t) => (
                          <Badge
                            key={t}
                            size="xs"
                            color="yellow"
                            variant="light"
                          >
                            ? {t}
                          </Badge>
                        ))}
                        {level.denied.map((t) => (
                          <Badge
                            key={t}
                            size="xs"
                            color="red"
                            variant="light"
                          >
                            ✗ {t}
                          </Badge>
                        ))}
                      </Group>
                    </Card>
                  ))}
                </Stack>
              </Paper>
            )}

            {module.transportTypes && (
              <Paper p="xl" radius="md" withBorder>
                <Title order={3} mb="md">
                  传输方式
                </Title>
                <SimpleGrid cols={{ base: 1, md: 2 }}>
                  {module.transportTypes.map((tt, i) => (
                    <Card key={i} padding="md" withBorder>
                      <Badge mb="xs">{tt.type}</Badge>
                      <Text size="sm" mb="xs">
                        {tt.description}
                      </Text>
                      <Text size="xs" c="dimmed">
                        适用场景：{tt.useCase}
                      </Text>
                    </Card>
                  ))}
                </SimpleGrid>
              </Paper>
            )}

            {module.agentTypes && (
              <Paper p="xl" radius="md" withBorder>
                <Title order={3} mb="md">
                  子代理类型
                </Title>
                <SimpleGrid cols={{ base: 1, md: 3 }}>
                  {module.agentTypes.map((at, i) => (
                    <Card key={i} padding="md" withBorder>
                      <Text fw={700} mb="xs">
                        {at.name}
                      </Text>
                      <Text size="sm" mb="sm">
                        {at.description}
                      </Text>
                      <Text size="xs" c="dimmed" mb="xs">
                        {at.useCase}
                      </Text>
                      <Group gap={4}>
                        {at.tools.map((t) => (
                          <Badge key={t} size="xs" variant="outline">
                            {t}
                          </Badge>
                        ))}
                      </Group>
                    </Card>
                  ))}
                </SimpleGrid>
              </Paper>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="code" pt="xl">
          <Stack>
            <Paper p="xl" radius="md" withBorder>
              <Title order={3} mb="md">
                关键源码文件
              </Title>
              <Stack>
                {module.keyFiles.map((file, i) => (
                  <Group key={i} p="sm" style={{ borderRadius: 8, border: "1px solid var(--mantine-color-default-border)" }}>
                    <ThemeIcon size={36} radius="md" variant="light" color="blue">
                      <IconFileCode size={18} />
                    </ThemeIcon>
                    <Box style={{ flex: 1 }}>
                      <Code>{file.path}</Code>
                      <Text size="sm" c="dimmed" mt={2}>
                        {file.description}
                      </Text>
                    </Box>
                  </Group>
                ))}
              </Stack>
            </Paper>

            <Paper p="xl" radius="md" withBorder>
              <Title order={3} mb="md">
                核心代码示例
              </Title>
              <ScrollArea>
                <CodeHighlight code={module.codeExample} language="typescript" />
              </ScrollArea>
            </Paper>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="decisions" pt="xl">
          <Stack>
            {module.designDecisions.map((decision, i) => (
              <Paper key={i} p="xl" radius="md" withBorder>
                <Group mb="md">
                  <ThemeIcon size={36} radius="md" variant="light" color="yellow">
                    <IconBulb size={20} />
                  </ThemeIcon>
                  <Title order={4}>{decision.title}</Title>
                </Group>
                <Text mb="md">{decision.description}</Text>
                <Blockquote color="blue" mt="md">
                  <Text size="sm">
                    <strong>权衡：</strong>
                    {decision.tradeoff}
                  </Text>
                </Blockquote>
              </Paper>
            ))}
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
