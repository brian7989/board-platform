import "@mantine/core/styles.css";
import "./styles.css";
import { MantineProvider } from "@mantine/core";
import { mountWidget } from "@overmind/widget-sdk";
import { hostOrigins } from "../../../origins";
import { theme } from "../../../theme";
import { Widget } from "./Widget";

mountWidget(
  () => (
    <MantineProvider theme={theme}>
      <Widget />
    </MantineProvider>
  ),
  { hostOrigins },
);
