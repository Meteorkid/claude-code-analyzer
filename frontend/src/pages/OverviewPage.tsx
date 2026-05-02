import { useState, useEffect } from "react";
import {
  Title,
  Text,
  SimpleGrid,
  Card,
  Group,
  Stack,
  Paper,
  ThemeIcon,
  Box,
  Skeleton,
} from "@mantine/core";
import ErrorState from "../components/ErrorState";
import {
  IconRefresh,
  IconHammer,
  IconDatabase,
  IconShield,
  IconCode,
  IconCpu,
  IconLicense,
  IconTools,
  IconServer,
  IconBrain,
} from "@tabler/icons-react";

const iconMap: Record<string, React.FC<{ size?: number; stroke?: number }>> = {
  refresh: IconRefresh,
  hammer: IconHammer,
  database: IconDatabase,
  shield: IconShield,
  code: IconCode,
  cpu: IconCpu,
  license: IconLicense,
  tools: IconTools,
  platform: IconServer,
  model: IconBrain,
};

interface OverviewData {
  tagline: string;
  description: string;
  metrics: { label: string; value: string; icon: string }[];
  highlights: { title: string; description: string; icon: string }[];
}

export default function OverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setError(null);
    fetch("/api/overview")
      .then((r) => r.json())
      .then(setData)
      .catch((err) => { console.error(err); setError("加载数据失败"); });
  };

  useEffect(loadData, []);

  if (error) return <ErrorState message={error} onRetry={loadData} />;

  if (!data) {
    return (
      <Stack>
        <Skeleton height={30} width="60%" />
        <Skeleton height={80} />
        <SimpleGrid cols={3}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} height={80} />
          ))}
        </SimpleGrid>
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      <Box>
        <Title order={1} mb="xs">
          Claude Code 源码分析
        </Title>
        <Text size="xl" c="dimmed" mb="md">
          {data.tagline}
        </Text>
        <Text size="md" maw={800}>
          {data.description}
        </Text>
      </Box>

      <Title order={2}>关键指标</Title>
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
        {data.metrics.map((metric) => {
          const Icon = iconMap[metric.icon] || IconCode;
          return (
            <Card key={metric.label} padding="lg" radius="md" withBorder>
              <Group>
                <ThemeIcon size={48} radius="md" variant="light">
                  <Icon size={24} stroke={1.5} />
                </ThemeIcon>
                <Box>
                  <Text size="sm" c="dimmed">
                    {metric.label}
                  </Text>
                  <Text fw={600} size="lg">
                    {metric.value}
                  </Text>
                </Box>
              </Group>
            </Card>
          );
        })}
      </SimpleGrid>

      <Title order={2}>核心特性</Title>
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        {data.highlights.map((hl) => {
          const Icon = iconMap[hl.icon] || IconCode;
          return (
            <Paper key={hl.title} p="xl" radius="md" withBorder>
              <Group mb="md">
                <ThemeIcon size={40} radius="md" variant="gradient">
                  <Icon size={22} stroke={1.5} />
                </ThemeIcon>
                <Title order={3}>{hl.title}</Title>
              </Group>
              <Text c="dimmed">{hl.description}</Text>
            </Paper>
          );
        })}
      </SimpleGrid>
    </Stack>
  );
}
