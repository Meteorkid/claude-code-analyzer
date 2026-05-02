import { Stack, Text, Button, Center } from "@mantine/core";
import { IconAlertTriangle, IconRefresh } from "@tabler/icons-react";

interface Props {
  message?: string;
  onRetry?: () => void;
}

export default function ErrorState({ message = "加载数据失败，请稍后重试", onRetry }: Props) {
  return (
    <Center mih={300}>
      <Stack align="center" gap="md">
        <IconAlertTriangle size={48} stroke={1.5} color="var(--mantine-color-red-6)" />
        <Text c="dimmed" size="lg">{message}</Text>
        {onRetry && (
          <Button
            variant="light"
            leftSection={<IconRefresh size={16} />}
            onClick={onRetry}
          >
            重试
          </Button>
        )}
      </Stack>
    </Center>
  );
}
