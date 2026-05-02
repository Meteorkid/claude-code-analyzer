import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Modal,
  TextInput,
  Stack,
  Text,
  Group,
  Badge,
  Box,
  Loader,
  ScrollArea,
  UnstyledButton,
  Kbd,
  Divider,
} from "@mantine/core";
import {
  IconSearch,
  IconComponents,
  IconSchema,
  IconArrowsExchange,
  IconFolder,
  IconMessageCode,
  IconBrain,
  IconDatabase,
  IconInfoCircle,
} from "@tabler/icons-react";

interface SearchResult {
  type: string;
  id: string;
  title: string;
  subtitle: string;
  category: string;
  score: number;
}

const typeIcons: Record<string, React.FC<{ size?: number }>> = {
  module: IconComponents,
  architecture: IconSchema,
  flow: IconArrowsExchange,
  source: IconFolder,
  prompt: IconMessageCode,
  memory: IconBrain,
  context: IconDatabase,
  overview: IconInfoCircle,
};

const typeLabels: Record<string, string> = {
  module: "模块",
  architecture: "架构",
  flow: "流程",
  source: "源码",
  prompt: "提示词",
  memory: "记忆",
  context: "上下文",
  overview: "概览",
};

const typeRoutes: Record<string, (r: SearchResult) => string> = {
  module: (r) => `/modules/${r.id}`,
  architecture: () => `/architecture`,
  flow: () => `/flows`,
  source: () => `/source-tree`,
  prompt: () => `/prompts`,
  memory: () => `/memory`,
  context: () => `/context`,
  overview: () => `/`,
};

interface Props {
  opened: boolean;
  onClose: () => void;
}

export default function SearchModal({ opened, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!opened) {
      setQuery("");
      setResults([]);
    }
  }, [opened]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then(setResults)
        .catch(console.error)
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = useCallback(
    (result: SearchResult) => {
      const route = typeRoutes[result.type];
      if (route) {
        navigate(route(result));
        onClose();
      }
    },
    [navigate, onClose]
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="全站搜索"
      size="lg"
      padding={0}
      withCloseButton={false}
    >
      <Box p="md" pb={0}>
        <TextInput
          placeholder="搜索模块、架构、流程、提示词、记忆、上下文..."
          leftSection={
            loading ? <Loader size={16} /> : <IconSearch size={16} />
          }
          rightSection={<Kbd size="xs">ESC</Kbd>}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          autoFocus
          size="lg"
        />
      </Box>

      {results.length > 0 && (
        <ScrollArea style={{ maxHeight: 400 }} p="md">
          <Stack gap={4}>
            {results.map((result, i) => {
              const Icon = typeIcons[result.type] || IconSearch;
              return (
                <UnstyledButton
                  key={`${result.type}-${result.id}-${i}`}
                  onClick={() => handleSelect(result)}
                  p="sm"
                  style={{
                    borderRadius: 8,
                    width: "100%",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background =
                      "var(--mantine-color-default-hover)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background =
                      "transparent";
                  }}
                >
                  <Group>
                    <Icon size={20} />
                    <Box style={{ flex: 1 }}>
                      <Group gap="xs">
                        <Text fw={600} size="sm">
                          {result.title}
                        </Text>
                        <Badge size="xs" variant="light">
                          {typeLabels[result.type]}
                        </Badge>
                        {result.category && (
                          <Badge size="xs" variant="outline" color="gray">
                            {result.category}
                          </Badge>
                        )}
                      </Group>
                      <Text size="xs" c="dimmed" lineClamp={1}>
                        {result.subtitle}
                      </Text>
                    </Box>
                  </Group>
                </UnstyledButton>
              );
            })}
          </Stack>
        </ScrollArea>
      )}

      {query && !loading && results.length === 0 && (
        <Box p="xl" ta="center">
          <Text c="dimmed">未找到匹配结果</Text>
        </Box>
      )}

      {!query && (
        <Box p="md">
          <Text size="xs" c="dimmed">
            输入关键词搜索模块、架构组件、流程和源码文件。支持中文和英文搜索。
          </Text>
        </Box>
      )}
    </Modal>
  );
}
