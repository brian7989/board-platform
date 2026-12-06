import { Button, Text } from "@mantine/core";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import { actions, useBoardAction } from "@your-org/board-sdk/widget";

export function PauseButton({ robotId, paused }: { robotId: string; paused: boolean }) {
  const pause = useBoardAction(actions.robots.pause);
  const resume = useBoardAction(actions.robots.resume);
  const toggle = paused ? resume : pause;
  const error = pause.error ?? resume.error;

  return (
    <>
      <Button
        size="compact-sm"
        variant="light"
        leftSection={paused ? <IconPlayerPlay size={14} /> : <IconPlayerPause size={14} />}
        loading={toggle.pending}
        onClick={() => toggle.run(robotId)}
      >
        {paused ? "Resume" : "Pause"}
      </Button>
      {error && (
        <Text role="alert" size="xs" c="red">
          {error}
        </Text>
      )}
    </>
  );
}
