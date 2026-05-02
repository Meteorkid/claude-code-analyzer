import { Center, Stack, Text, Button, Title } from "@mantine/core";
import { IconHome } from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Center mih="60vh">
      <Stack align="center" gap="md">
        <Title order={1} c="dimmed">
          404
        </Title>
        <Text size="lg" c="dimmed">
          页面不存在
        </Text>
        <Button
          variant="light"
          leftSection={<IconHome size={16} />}
          onClick={() => navigate("/")}
        >
          返回首页
        </Button>
      </Stack>
    </Center>
  );
}
