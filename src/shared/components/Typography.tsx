import {
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
  Platform,
} from "react-native";
import React from "react";

import { FONTS, colors } from "design-constants";
import { typographyStyles } from "shared/styles";

/**
 * This module exports a Typography component which can be used as a drop in
 * replacement for the Text component.
 * It provides a set of pre-defined styles and font weights which are
 * consistent with the design system of the app.
 *
 * Additionally, this module also exports the typography styles as a constant
 * which can be used to create custom styles in other components.
 */

const fontWeightVariants = {
  REGULAR: FONTS.WORK_SANS_REGULAR,
  REGULAR_ITALIC: FONTS.WORK_SANS_ITALIC,
  MEDIUM: FONTS.WORK_SANS_MEDIUM,
  MEDIUM_ITALIC: FONTS.WORK_SANS_MEDIUMITALIC,
  SEMIBOLD: FONTS.WORK_SANS_SEMIBOLD,
  SEMIBOLD_ITALIC: FONTS.WORK_SANS_SEMIBOLDITALIC,
  BOLD: FONTS.WORK_SANS_BOLD,
  BOLD_ITALIC: FONTS.WORK_SANS_BOLDITALIC,
  EXTRA_BOLD: FONTS.WORK_SANS_EXTRA_BOLD,
  EXTRA_BOLD_ITALIC: FONTS.WORK_SANS_EXTRA_BOLDITALIC,
} as const;

type TypographyAlign = "left" | "right" | "center" | "justify" | "auto";

interface TypographyProps extends TextProps {
  variant: keyof typeof typographyStyles;
  align?: TypographyAlign;
  color?: string;
  style?: StyleProp<TextStyle>;
  fontWeight?: keyof typeof fontWeightVariants;
}

/**
 * This is a wrapper component around the Text component.
 * It provides a set of pre-defined styles and font weights which are
 * consistent with the design system of the app.
 *
 * @param variant - The variant of the typography to be used, primarily there
 * are three variants: Headings, Paragraphs and Labels and then each of these
 * have been setup with different font sizes, line heights and letter spacing
 * and are available through the size modifiers of "LG", "MD", "SM" etc.
 * @param fontWeight - The font weight to be used, this is predefined for each
 * variant and can be overridden if needed, the defaults are:
 * - Headings: BOLD
 * - Paragraphs: MEDIUM
 * - Labels: MEDIUM
 * @param align - The alignment of the text, this is setup to be left by
 * default.
 * @param color - The color of the text, this is setup to be primary by default.
 * @param style - Any additional custom styles to be applied to the Text, this
 * should be compatible with TextStyle.
 * @param children - The content to be rendered inside the component.
 *
 * @example
 * import { View } from "react-native";
 * import { Typography } from "shared/components";
 *
 * export default function App() {
 *   return (
 *     <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
 *       <Typography variant="H_LG">Hello World</Typography>
 *     </View>
 *   );
 * }
 *
 */
export function Typography({
  variant,
  children,
  align = "left",
  color = colors.text.PRIMARY,
  fontWeight,
  style,
  ...restProps
}: TypographyProps) {
  const baseStyle = {
    ...typographyStyles[variant],
    textAlign: align,
    color: color,
  };

  if (fontWeight) {
    baseStyle.fontFamily = fontWeightVariants[fontWeight];
  }

  return (
    <Text
      style={[baseStyle, style]}
      allowFontScaling={false}
      {...(Platform.OS === "android" && { textBreakStrategy: "simple" })}
      {...restProps}
    >
      {children}
    </Text>
  );
}
