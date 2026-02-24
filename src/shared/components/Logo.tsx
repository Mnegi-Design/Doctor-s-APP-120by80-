import {
  useColorScheme,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import { Image } from "expo-image";

type Dims = { width: number; height: number };
/**
 * This function computes the size of the logo based on the device dimension
 * accounting for the dimensions used in the design and the dimension of the
 * device used in the design.
 * This will primarily help in ensuring consistent aspect ratio of the logo
 * across different devices.
 */
export function logoSize({
  deviceSize,
  logoSizeInDesign,
}: {
  deviceSize: Dims;
  logoSizeInDesign: Dims;
}) {
  const { width: deviceWidth, height: deviceHeight } = deviceSize;
  const { width: designWidth, height: designHeight } = logoSizeInDesign;

  const [designDeviceWidth, designDeviceHeight] = [360, 800];

  const width = (designWidth / designDeviceWidth) * deviceWidth;
  const height = (designHeight / designDeviceHeight) * deviceHeight;
  return { width, height };
}

/**
 * This component displays the logo of the application and is placed in the
 * center of screen, it also accounts for the size of the device and adjusts
 * the size of the logo accordingly.
 * If no size is provided, the logo will be scaled to 80% of the width and 60%
 * of the height of the device.
 */
export function Logo({
  containerStyle,
  size,
  considerColorScheme = true,
}: {
  containerStyle?: ViewStyle;
  size: Dims;
  considerColorScheme?: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const logo =
    considerColorScheme && useColorScheme() === "dark"
      ? require("../../assets/logos/base_logo_dark.png")
      : require("../../assets/logos/base_logo_light.png");

  if (!size || !size.width || !size.height) {
    // TODO: This isn't fixing the problem in iOS of reopening the app
    // and the image now being shown as well as the logo not being
    // visible.
    size = { width: width * 0.8, height: height * 0.6 };
  }

  return (
    <View
      style={{
        alignItems: "center",
        ...(containerStyle && containerStyle),
      }}
    >
      <Image
        style={{ width: size.width, height: size.height }}
        source={logo}
        contentFit="contain"
      />
    </View>
  );
}
