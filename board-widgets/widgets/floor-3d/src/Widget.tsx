import { Box } from "@mantine/core";
import { Legend } from "./legend/Legend";
import { RobotCard } from "./robots/RobotCard";
import { FloorScene } from "./scene/FloorScene";

export function Widget() {
  return (
    <Box pos="relative" w="100%" h="100%" mih={480}>
      <FloorScene />
      <RobotCard />
      <Legend />
    </Box>
  );
}
