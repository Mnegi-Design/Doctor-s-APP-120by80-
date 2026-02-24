import React, { useRef, ReactNode, useEffect, useCallback } from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
// import {
//   BottomSheetModal,
//   BottomSheetModalProvider,
//   BottomSheetBackdrop,
//   BottomSheetView,
// } from "@gorhom/bottom-sheet";

import { colors, spacing, borderRadius } from "design-constants";
import { Typography } from "./Typography";

type CustomBottomSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  variant?: "SM" | "MD" | "LG";
  isShowIndicator?: boolean;
};

const snapPoint = {
  SM: 0,
  MD: 1,
  LG: 2,
};

// export const CustomBottomSheet = ({
//   isOpen,
//   onClose,
//   children,
//   variant = "MD",
//   isShowIndicator = false,
// }: CustomBottomSheetProps) => {
//   const bottomSheetModalRef = useRef<BottomSheetModal>(null);

//   const handleDismissModalPress = () => {
//     bottomSheetModalRef.current?.dismiss();
//     onClose();
//   };

//   const handlePresentModalPress = useCallback(() => {
//     bottomSheetModalRef.current?.present();
//   }, []);

//   useEffect(() => {
//     if (isOpen) {
//       handlePresentModalPress();
//     } else {
//       handleDismissModalPress();
//     }
//   }, [isOpen, handlePresentModalPress]);

//   const renderBottomSheet = () => (
//     <BottomSheetModalProvider>
//       <BottomSheetModal
//         ref={bottomSheetModalRef}
//         snapPoints={["40%", "65%", "85%"]}
//         index={snapPoint[variant]}
//         onDismiss={handleDismissModalPress}
//         enablePanDownToClose={true}
//         enableContentPanningGesture={false}
//         backdropComponent={(props) => (
//           <BottomSheetBackdrop
//             {...props}
//             appearsOnIndex={0}
//             disappearsOnIndex={-1}
//           />
//         )}
//         backgroundStyle={styles.bottomSheetStyle}
//         handleComponent={isShowIndicator ? undefined : null}
//         handleIndicatorStyle={isShowIndicator ? styles.topIndicator : undefined}
//       >
//         <BottomSheetView style={styles.contentContainer}>
//           {children}
//         </BottomSheetView>
//       </BottomSheetModal>
//     </BottomSheetModalProvider>
//   );
//   return renderBottomSheet();
// };

// This should be available in the custom bottom sheet component itself
export function BottomSheetHeader({
  title,
  cancelHandler,
  iconSize,
  accessibilityLabel,
}: {
  title: string;
  cancelHandler?: () => void;
  iconSize?: number;
  accessibilityLabel?: string;
}) {
  const iconWidth = cancelHandler ? iconSize ?? 32 : 0;
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View style={{ width: iconWidth }}></View>
      <View style={{ flex: 1 }}>
        <Typography variant="H_SM" align="center" color={colors.text.LABEL}>
          {title}
        </Typography>
      </View>
      {cancelHandler && (
        <Pressable
          onPress={cancelHandler}
          style={({ pressed }) => [
            { minWidth: 44, minHeight: 44 },
            { opacity: pressed ? 0.5 : 1 },
          ]}
          accessibilityLabel={accessibilityLabel ?? "close sheet"}
        >
          <MaterialIcons
            name={"close"}
            size={iconWidth}
            color={colors.text.ICON}
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
  },
  bottomSheetStyle: {
    borderTopLeftRadius: spacing.XLG,
    borderTopRightRadius: spacing.XLG,
    backgroundColor: colors.bg.PRIMARY,
    borderWidth: 1.5,
    borderColor: colors.border.DEFAULT,
  },
  topIndicator: {
    width: 75,
    height: 3,
    backgroundColor: colors.bg.BRAND,
    borderRadius: borderRadius.XSM,
  },
});
