import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import {
  AppShell,
  NavLink,
  Group,
  Text,
  TextInput,
  ActionIcon,
  useMantineColorScheme,
  ScrollArea,
  Box,
  Kbd,
  Modal,
  Stack,
  Badge,
  UnstyledButton,
  Divider,
} from "@mantine/core";
import { useDisclosure, useHotkeys } from "@mantine/hooks";
import {
  IconSearch,
  IconSun,
  IconMoon,
  IconHome,
  IconSchema,
  IconComponents,
  IconArrowsExchange,
  IconFolder,
  IconBrandGithub,
  IconX,
  IconMessageCode,
  IconBrain,
  IconDatabase,
} from "@tabler/icons-react";
import OverviewPage from "./pages/OverviewPage";
import ArchitecturePage from "./pages/ArchitecturePage";
import ModulesPage from "./pages/ModulesPage";
import ModuleDetailPage from "./pages/ModuleDetailPage";
import FlowsPage from "./pages/FlowsPage";
import SourceTreePage from "./pages/SourceTreePage";
import PromptsPage from "./pages/PromptsPage";
import MemoryPage from "./pages/MemoryPage";
import ContextPage from "./pages/ContextPage";
import NotFoundPage from "./pages/NotFoundPage";
import SearchModal from "./components/SearchModal";

const navItems = [
  { icon: IconHome, label: "项目概览", path: "/" },
  { icon: IconSchema, label: "架构总览", path: "/architecture" },
  { icon: IconComponents, label: "核心模块", path: "/modules" },
  { icon: IconArrowsExchange, label: "关键流程", path: "/flows" },
  { icon: IconMessageCode, label: "提示词分析", path: "/prompts" },
  { icon: IconBrain, label: "Memory 系统", path: "/memory" },
  { icon: IconDatabase, label: "上下文管理", path: "/context" },
  { icon: IconFolder, label: "源码目录", path: "/source-tree" },
];

export default function App() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchOpened, { open: openSearch, close: closeSearch }] =
    useDisclosure(false);

  useHotkeys([["mod+k", openSearch]]);

  return (
    <>
      <SearchModal opened={searchOpened} onClose={closeSearch} />
      <AppShell
        header={{ height: 56 }}
        navbar={{ width: 260, breakpoint: "sm" }}
        padding="md"
      >
        <AppShell.Header>
          <Group h="100%" px="md" justify="space-between">
            <Group>
              <Text size="xl" fw={700}>
                🔍
              </Text>
              <Box>
                <Text size="lg" fw={700} lh={1.2}>
                  Claude Code 源码分析
                </Text>
                <Text size="xs" c="dimmed" lh={1.2}>
                  Architecture Deep Dive
                </Text>
              </Box>
            </Group>

            <Group>
              <TextInput
                placeholder="搜索模块、概念..."
                leftSection={<IconSearch size={16} />}
                rightSection={<Kbd size="xs">⌘K</Kbd>}
                onClick={openSearch}
                readOnly
                style={{ cursor: "pointer", width: 260 }}
                size="sm"
              />
              <ActionIcon
                variant="default"
                size="lg"
                onClick={() => toggleColorScheme()}
                title="切换亮/暗色模式"
              >
                {colorScheme === "dark" ? (
                  <IconSun size={18} />
                ) : (
                  <IconMoon size={18} />
                )}
              </ActionIcon>
            </Group>
          </Group>
        </AppShell.Header>

        <AppShell.Navbar p="md">
          <AppShell.Section grow component={ScrollArea}>
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                label={item.label}
                leftSection={<item.icon size={20} stroke={1.5} />}
                active={location.pathname === item.path}
                onClick={() => navigate(item.path)}
                mb={4}
                style={{ borderRadius: 8 }}
              />
            ))}
          </AppShell.Section>
          <AppShell.Section>
            <Divider mb="sm" />
            <UnstyledButton
              onClick={() =>
                window.open(
                  "https://github.com/anthropics/claude-code",
                  "_blank"
                )
              }
              style={{ width: "100%" }}
            >
              <Group>
                <IconBrandGithub size={20} stroke={1.5} />
                <Text size="sm">GitHub 源码仓库</Text>
              </Group>
            </UnstyledButton>
          </AppShell.Section>
        </AppShell.Navbar>

        <AppShell.Main>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/modules/:moduleId" element={<ModuleDetailPage />} />
            <Route path="/flows" element={<FlowsPage />} />
            <Route path="/prompts" element={<PromptsPage />} />
            <Route path="/memory" element={<MemoryPage />} />
            <Route path="/context" element={<ContextPage />} />
            <Route path="/source-tree" element={<SourceTreePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell.Main>
      </AppShell>
    </>
  );
}
