// Inlined in the document head: applies the stored theme choice before the page is drawn.
import { applyChoice, readChoice } from "./themes.js";

applyChoice(readChoice());
