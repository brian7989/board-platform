import { Paper } from "@mantine/core";
import { BatteryList } from "./robots/BatteryList";

export function Widget() {
  return (
    <Paper h="100%" mih={360} p="sm" radius={0}>
      <BatteryList />
    </Paper>
  );
}
