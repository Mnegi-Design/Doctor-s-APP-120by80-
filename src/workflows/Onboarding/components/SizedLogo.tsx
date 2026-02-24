import { Logo, logoSize } from "shared/components";
import { useWindowDimensions, type ViewStyle } from "react-native";

/**
 * This component provides a sized logo, centered in the screen and of the size
 * as specified in the designs of this workflow.
 */
export function SizedLogo({ containerStyle }: { containerStyle?: ViewStyle }) {
  // This component is using a hook which is against general practice in the
  // repository. However, the hook used here is actually one provided by
  // react-native and this is essentially a convenience wrapper component.
  const dims = useWindowDimensions();
  return (
    <Logo
      containerStyle={containerStyle}
      size={logoSize({
        deviceSize: dims,
        logoSizeInDesign: { width: 186, height: 145 },
      })}
    />
  );
}
