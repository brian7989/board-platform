import "@mantine/core/styles.css";
import "./styles.css";
import "./styles.css";
import { MantineProvider } from "@mantine/core";
import { mountWidget } from "@your-org/board-sdk/widget";
import { boardOrigins } from "../../../origins";
import { theme } from "../../../theme";
import { Widget } from "./Widget";

mountWidget(
  () => (
    <MantineProvider theme={theme}>
      <Widget />
    </MantineProvider>
  ),
  { boardOrigins },
);
