import { trait } from "koota";
import { EventBus } from "../events";

export const Events = trait(() => ({
  bus: new EventBus(),
}));
