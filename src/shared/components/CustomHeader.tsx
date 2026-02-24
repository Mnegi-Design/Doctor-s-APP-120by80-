import { View, StatusBar, Platform, Pressable } from "react-native";
import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

import { colors, spacing } from "design-constants";
import { Typography } from "./Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface CustomHeaderProps {
  heading: string;
  subHeading?: string;
  noBack?: boolean;
  accessibilityLabel?: string;
  backHandler?: () => void;
}

// This is the alternate header implementation which was done in the
// designs of the application
// export const CustomHeader: React.FC<CustomHeaderProps> = ({
//   heading,
//   subHeading,
//   hasBackButton,
// }) => {
//   const insets = useSafeAreaInsets();
//   const navigation = useNavigation<ScreenProps["navigation"]>();
//   console.log("insets: ", insets);
//   // linearGradient component cannot accept the default StyleSheet
//   return (
//     <View>
//       <LinearGradient
//         colors={[
//           // colors.border.GRADIENT_1_START,
//           colors.border.GRADIENT_2_START,
//           colors.border.GRADIENT_2_END,
//           // colors.border.GRADIENT_1_END,
//         ]}
//         // locations={[0.0, 0.4, 0.7, 1.0]}
//         locations={[0.2, 0.7]}
//         start={{ x: 1, y: 0 }}
//         end={{ x: 0, y: 0 }}
//         dither={false}
//         style={{
//           // marginTop: insets.top,
//           padding: 4,
//           borderBottomLeftRadius: borderRadius.SM,
//           borderBottomRightRadius: borderRadius.SM,
//           // borderRadius: borderRadius.SM,
//         }}
//       >
//         {/* This removes the top border */}
//         <View
//           style={{
//             marginTop: insets.top,
//             // paddingTop: insets.top,
//             backgroundColor: colors.bg.PRIMARY,
//             // borderTopLeftRadius: 50,
//             // borderTopRightRadius: 50,
//             // borderRadius: borderRadius.MD,
//             borderBottomLeftRadius: borderRadius.MD,
//             borderBottomRightRadius: borderRadius.MD,
//           }}
//         >
//           <View
//             style={{
//               paddingHorizontal: hasBackButton ? spacing.MD : spacing.XLG,
//               flexDirection: "row",
//               gap: hasBackButton ? spacing.MD : 0,
//             }}
//           >
//             {hasBackButton && (
//               <View style={{ alignSelf: "center" }}>
//                 <MaterialIcons
//                   name="arrow-back"
//                   size={24}
//                   color={colors.text.ICON}
//                   onPress={() => navigation.pop()}
//                 />
//               </View>
//             )}
//             <View>
//               <Typography variant="H_MD" color={colors.text.BRAND}>
//                 {heading}
//               </Typography>
//               {subHeading && (
//                 <Typography variant="P_SM" color={colors.text.PLACEHOLDER}>
//                   {subHeading}
//                 </Typography>
//               )}
//             </View>
//           </View>
//         </View>
//         <StatusBar barStyle={"dark-content"} />
//       </LinearGradient>
//     </View>
//   );
// };

/**
 * This component also handled the StatusBar implementation to conform with the
 * design of the header, parent components should be careful is implementing
 * their own variation of the StatusBar.
 */
export function CustomHeader({
  heading,
  subHeading,
  accessibilityLabel,
  noBack = false,
  backHandler,
}: CustomHeaderProps) {
  const navigation = useNavigation();
  return (
    <View>
      <StyledStatusBar />
      <View
        style={{
          minHeight: 48,
          maxHeight: 72,
          backgroundColor: colors.bg.PRIMARY,
          paddingHorizontal: spacing.MD,
          flexDirection: "row",
          // gap, paddingVertical are split out to allow for the back button to
          // have a larger hit area
        }}
      >
        {!noBack && (
          <Pressable
            style={{
              alignSelf: "center",
              minHeight: 40,
              minWidth: 40,
              paddingRight: spacing.XSM,
              paddingVertical: spacing.XSM,
            }}
            onPress={() => {
              if (backHandler) {
                backHandler();
              } else {
                navigation.goBack();
              }
            }}
            accessibilityLabel={accessibilityLabel || "Previous screen"}
          >
            <MaterialIcons
              name={Platform.OS === "ios" ? "arrow-back-ios" : "arrow-back"}
              size={28}
              color={colors.text.BRAND}
            />
          </Pressable>
        )}
        <View style={{ paddingVertical: spacing.XSM }}>
          <Typography
            variant={subHeading !== undefined ? "H_SM" : "H_MD"}
            fontWeight="MEDIUM"
            color={colors.text.BRAND}
            style={{ textAlignVertical: "center" }}
          >
            {heading}
          </Typography>
          {subHeading && (
            <Typography
              variant="L_LG"
              fontWeight="REGULAR"
              color={colors.text.PLACEHOLDER}
            >
              {subHeading}
            </Typography>
          )}
        </View>
      </View>
    </View>
  );
}

export function StyledStatusBar() {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={[colors.border.GRADIENT_2_START, colors.border.GRADIENT_2_END]}
      locations={[0.2, 0.7]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 0 }}
      dither={false}
      style={{
        height: insets.top,
      }}
    >
      {/* TODO: This should be depending also on the current theme */}
      <StatusBar
        translucent={true}
        backgroundColor={"transparent"}
        barStyle={Platform.OS === "ios" ? "dark-content" : "light-content"}
      />
    </LinearGradient>
  );
}
