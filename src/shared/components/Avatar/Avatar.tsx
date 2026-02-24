import React from "react";
import { View, StyleSheet, PressableProps, Pressable } from "react-native";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, borderRadius } from "design-constants";

const ICON_BG_RATIO = 0.75;

// this is the size of the avatar index:0, and icon size index:1
const AVATAR_SIZES = {
  SM: [36, 8],
  MD: [64, 16],
  LG: [96, 24],
  XLG: [128, 48],
} as const;

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;
type Shape = "round" | "square";
type Size = keyof typeof AVATAR_SIZES;

type BottomIconDetails =
  | {
      onlineIndicator: true;
      isOnline?: boolean;
    }
  | {
      onlineIndicator?: false;
      isOnline?: never;
    };

type TopIconDetails =
  | {
      topIcon: IconName;
      iconSize?: number;
      iconBg?: string;
      iconColor?: string;
      topIconAriaLabel?: string;
    }
  | {
      topIcon?: undefined;
      iconSize?: never;
      iconBg?: never;
      iconColor?: never;
      topIconAriaLabel?: never;
    };

type ImageDetails =
  | {
      source: React.ComponentProps<typeof Image>["source"];
      fallback?: IconName;
      imageAriaLabel?: string;
    }
  | {
      source?: undefined;
      fallback?: IconName;
      imageAriaLabel?: never;
    };

type Clickable =
  | {
      onPress: () => void;
    }
  | {
      onPress?: undefined;
    };

type AvatarProps = BottomIconDetails &
  TopIconDetails &
  ImageDetails &
  Clickable & {
    size: Size;
    shape?: Shape;
    onPress?: () => void;
  } & PressableProps;

/**
 * size prop is mandatory for this component, simples use of this component  is
 * <Avatar size="SMALL" />
 */
export const Avatar: React.FC<AvatarProps> = ({
  size,
  source,
  topIcon,
  onlineIndicator,
  onPress,
  fallback,
  shape = "round",
  imageAriaLabel = "avatar image",
  ...restProps
}) => {
  const avSize = AVATAR_SIZES[size][0];
  const iconSize = restProps.iconSize || AVATAR_SIZES[size][1];
  const indicatorSize = AVATAR_SIZES[size][1];

  const renderImage = () => {
    if (source) {
      return (
        <Image
          source={source}
          style={[styles.image, styles.borderStyle, bRad(shape, size)]}
          accessibilityLabel={imageAriaLabel}
        />
      );
    }
    return (
      <View
        style={{
          backgroundColor: colors.bg.SECONDARY,
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          ...styles.borderStyle,
          ...bRad(shape, size),
        }}
      >
        <MaterialCommunityIcons
          name={fallback || "account"}
          size={avSize * ICON_BG_RATIO}
          // TODO: these should be fixed after the colors are updated
          color={colors.text.ICON}
        />
      </View>
    );
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { width: avSize, height: avSize },
        bRad(shape, size),
        pressed ? { opacity: 0.7 } : { opacity: 1 },
      ]}
      onPress={onPress}
      {...restProps}
    >
      {renderImage()}
      {topIcon && (
        <View
          style={[
            styles.iconContainer,
            iconPos("top", iconSize, shape),
            {
              width: iconSize,
              height: iconSize,
              backgroundColor: restProps.iconBg || colors.bg.PRIMARY,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={topIcon}
            size={iconSize * ICON_BG_RATIO}
            color={restProps.iconColor || colors.bg.BRAND}
            accessibilityLabel={restProps.topIconAriaLabel}
          />
        </View>
      )}
      {onlineIndicator && (
        <View
          style={[
            styles.iconContainer,
            iconPos("bottom", indicatorSize, shape),
            {
              width: indicatorSize,
              height: indicatorSize,
              backgroundColor: restProps.isOnline
                ? colors.misc.ONLINE
                : colors.misc.OFFLINE,
            },
          ]}
          accessibilityLabel="is online"
        ></View>
      )}
    </Pressable>
  );
};

const bRad = (shape: Shape, size: Size) => {
  if (shape === "round") {
    return { borderRadius: borderRadius.FULL };
  }
  if (["SMALL", "MEDIUM"].includes(size)) {
    return { borderRadius: borderRadius.XSM };
  }
  return { borderRadius: borderRadius.SM };
};

const offsetCalc = (iconSize: number) => {
  return {
    x: (-1 * iconSize) / 3,
    y: (-1 * iconSize) / 3,
  };
};

const iconPos = (
  position: "top" | "bottom",
  iconSize: number,
  shape: Shape
) => {
  let factor = 1;
  if (shape === "round") {
    factor = 0.0;
  }
  const { x, y } = offsetCalc(iconSize);
  return {
    right: x * factor,
    [position === "top" ? "top" : "bottom"]: y * factor,
  };
};

const styles = StyleSheet.create({
  container: {
    overflow: "visible",
    borderWidth: 0.5,
    borderColor: colors.border.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  iconContainer: {
    position: "absolute",
    borderRadius: borderRadius.FULL,
    justifyContent: "center",
    alignItems: "center",
  },
  borderStyle: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
});
