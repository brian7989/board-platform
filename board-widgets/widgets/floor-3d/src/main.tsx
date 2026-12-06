import "./styles.css";
import { mountWidget } from "@your-org/board-sdk/widget";
import { boardOrigins } from "../../../origins";
import { Widget } from "./Widget";

mountWidget(Widget, { boardOrigins });
