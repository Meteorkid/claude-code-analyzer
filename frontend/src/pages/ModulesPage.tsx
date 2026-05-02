import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Title,
  Text,
  SimpleGrid,
  Card,
  Group,
  Badge,
  Stack,
  Box,
  ThemeIcon,
  Skeleton,
  ActionIcon,
} from "@mantine/core";
import {
  IconRefresh,
  IconHammer,
  IconDatabase,
  IconShield,
  IconPlug,
  IconGitBranch,
  IconArrowRight,
} from "@tabler/icons-react";

const iconMap: Record<string, React.FC<{ size?: number; stroke?: number }>> = {
  refresh: IconRefresh,
  hammer: IconHammer,
  database: IconDatabase,
  shield: IconShield,
  plug: IconPlug,
  "git-branch": IconGitBranch,
};

interface ModuleSummary {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  category: string;
  overview: string;
}

export default function ModulesPage() {
  const [modules, setModules] = useState<ModuleSummary[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/modules")
      .then((r) => r.json())
      .then(setModules)
      .catch(console.error);
  }, []);

  if (modules.length === 0) {
    return (
      <Stack>
        <Skeleton height={30} width="40%" />
        <SimpleGrid cols={2}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} height={160} />
          ))}
        </SimpleGrid>
      </Stack>
    );
  }

  // 按 category 分组
  const grouped = modules.reduce<Record<string, ModuleSummary[]>>((acc, m) => {
    const cat = m.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(m);
    return acc;
  }, {});

  return (
    <Stack gap="xl">
      <Box>
        <Title order={1}>核心模块详解</Title>
        <Text c="dimmed">
          深入了解 Claude Code 的核心架构模块，点击卡片查看详细设计和源码分析
        </Text>
      </Box>

      {Object.entries(grouped).map(([category, mods]) => (
        <Box key={category}>
          <Title order={3} mb="md">
            {category}
          </Title>
          <SimpleGrid cols={{ base: 1, md: 2 }}>
            {mods.map((mod) => {
              const Icon = iconMap[mod.icon] || IconRefresh;
              return (
                <Card
                  key={mod.id}
                  padding="xl"
                  radius="md"
                  withBorder
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(`/modules/${mod.id}`)}
                >
                  <Group justify="space-between" mb="md">
                    <Group>
                      <ThemeIcon size={44} radius="md" variant="light">
                        <Icon size={24} stroke={1.5} />
                      </ThemeIcon>
                      <Box>
                        <Text fw={700} size="lg">
                          {mod.name}
                        </Text>
                        <Text size="sm" c="dimmed">
                          {mod.subtitle}
                        </Text>
                      </Box>
                    </Group>
                    <ActionIcon variant="subtle" size="lg">
                      <IconArrowRight size={20} />
                    </ActionIcon>
                  </Group>
                  <Text size="sm" lineClamp={3}>
                    {mod.overview}
                  </Text>
                </Card>
              );
            })}
          </SimpleGrid>
        </Box>
      ))}
    </Stack>
  );
}
