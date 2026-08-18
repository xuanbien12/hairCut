import { theme as antdTheme, type ThemeConfig } from "antd";

/** The 3 supported themes for the whole app. Do not hardcode a 4th theme name anywhere. */
export const THEME_NAMES = ["white", "pink", "black"] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const DEFAULT_THEME: ThemeName = "white";

/**
 * "white" and "pink" are both light-mode layouts (same bg/surface/text) —
 * they only differ in accent color (antd default blue vs pink). "black" is
 * the separate dark-mode layout. Do not give white/pink different
 * backgrounds.
 */

/**
 * Bumped-up sizing for actual text-entry controls only (Input, InputNumber,
 * Select, DatePicker...), scoped via `components` instead of the global
 * `token.controlHeight`. The global token also feeds height/spacing math on
 * components that don't scale the same way (Switch stays a fixed-size
 * toggle regardless), which threw Form rows out of vertical alignment when
 * an Input and a Switch shared a row. Scoping avoids that.
 */
const inputSizing = {
  controlHeight: 40,
  fontSize: 15,
};

/** Bumped-up Button sizing, scoped the same way as inputSizing above. */
const buttonSizing = {
  controlHeight: 42,
  controlHeightSM: 34,
  controlHeightLG: 50,
  fontSize: 15,
};

/**
 * Sidebar nav look: taller rounded items, active item shown as a soft
 * tinted pill (--color-primary-soft bg + --color-primary text/icon) instead
 * of antd's default flush full-width row. CSS-var values so this stays
 * correct across all 3 themes without a separate token block per theme.
 */
const menuSizing = {
  itemHeight: 44,
  itemMarginBlock: 4,
  itemMarginInline: 12,
  itemBorderRadius: 10,
  iconSize: 18,
  fontSize: 15,
  itemColor: "var(--color-text-muted)",
  itemHoverColor: "var(--color-text)",
  itemHoverBg: "var(--color-surface)",
  itemSelectedBg: "var(--color-primary-soft)",
  itemSelectedColor: "var(--color-primary)",
};

const componentSizing: ThemeConfig["components"] = {
  Input: inputSizing,
  InputNumber: inputSizing,
  Select: inputSizing,
  DatePicker: inputSizing,
  Cascader: inputSizing,
  Mentions: inputSizing,
  Button: buttonSizing,
  Menu: menuSizing,
};

const lightLayout: ThemeConfig["token"] = {
  borderRadius: 10,
  fontFamily: "var(--font-sans)",
  colorBgBase: "#ffffff",
  colorTextBase: "#1a1420",
};

/** antd ConfigProvider tokens per theme. Keep in sync with theme.css custom-property blocks. */
export const antdThemes: Record<ThemeName, ThemeConfig> = {
  // No colorPrimary override — stock antd default (blue) accent.
  white: {
    token: lightLayout,
    components: componentSizing,
  },
  pink: {
    token: {
      ...lightLayout,
      colorPrimary: "#ffc2d1",
    },
    components: componentSizing,
  },
  black: {
    algorithm: antdTheme.darkAlgorithm,
    token: {
      borderRadius: 10,
      fontFamily: "var(--font-sans)",
      colorPrimary: "#ff6fa5",
      colorBgBase: "#121014",
      colorTextBase: "#f2eef1",
    },
    components: componentSizing,
  },
};
