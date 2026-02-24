import React, { useState, type ComponentProps } from "react";
import { View, StyleSheet, Pressable, ScrollView } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import {
  getDocumentAsync,
  type DocumentPickerAsset,
} from "expo-document-picker";
import {
  launchImageLibraryAsync,
  type ImagePickerAsset,
} from "expo-image-picker";

import { colors, borderRadius, spacing } from "design-constants";
import { Typography } from "shared/components";
import { BottomSheetModal } from "workflows/Visit/components/ui";

interface UploadCardProps {
  fileName: string;
  usedFor: string;
  onSelection: (files: DocumentPickerAsset[] | ImagePickerAsset[]) => void;
  uploadProgress?: SharedValue<number>;
  subheading?: string;
  heading: string;
  noCrop?: boolean;
}

// TODO: Cleanup of styling is required, review the usage of custom values for styling instead
// of the standard values from the design system
// The component isn't generic enough presently, it should instead be taking a
// set of parameters in the onSelection prop to correctly handle the progress
// and upload complete animation

export function UploadCard({
  fileName,
  onSelection,
  usedFor,
  uploadProgress,
  subheading,
  heading,
  noCrop = false,
}: UploadCardProps) {
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploaded, setIsUploaded] = useState(false);

  // In case the user doesn't provide a progress value, we use the shared value
  // to animate a default progress bar to provide the user with a visual feedback
  const progressAnim = uploadProgress ? uploadProgress : useSharedValue(0);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: `${progressAnim.value * 100}%`,
    };
  });

  const onUploadCompleted = () => {
    setIsUploaded(true);
    setIsUploading(false);
  };

  const dummyAnimate = () => {
    setIsUploading(true);
    setIsUploaded(false);
    progressAnim.value = 0;
    progressAnim.value = withTiming(
      1,
      {
        duration: 1500,
      },
      (finished) => {
        if (finished) {
          scheduleOnRN(onUploadCompleted);
        }
      }
    );
  };

  const handleScanDocument = async () => {
    return true;
  };

  const handleImageUpload = async () => {
    // Check for permission to access gallery
    // No permissions request is necessary for launching the image library
    const result = await launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: !noCrop,
      // aspect: [16, 9],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      onSelection(result.assets);
      // Dummy pgoress animation
      if (!uploadProgress) {
        dummyAnimate();
      }
      setOpen(false);
    }
  };

  const handleDocumentUpload = async () => {
    // check for permission to access file system
    const file = await getDocumentAsync({
      copyToCacheDirectory: true,
    });

    if (!file.canceled) {
      onSelection(file.assets);

      if (!uploadProgress) {
        dummyAnimate();
      }
      setOpen(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.fileNameContainer}>
        <Typography
          variant="P_LG"
          fontWeight="SEMIBOLD"
          numberOfLines={1}
          color={colors.text.BRAND}
        >
          {fileName}
        </Typography>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.inputContainer,
          pressed && { opacity: 0.8 },
        ]}
        onPress={() => setOpen(true)}
        disabled={isUploading}
        accessibilityLabel={`upload ${fileName}`}
        accessibilityRole="button"
      >
        {isUploading ? (
          <View style={styles.uploadingWrapper}>
            <Animated.View style={[styles.progressBar, progressBarStyle]} />
            <Typography
              variant="P_LG"
              color={colors.text.PLACEHOLDER}
              style={styles.uploadingText}
            >
              Uploading...
            </Typography>
          </View>
        ) : isUploaded ? (
          <View style={styles.uploadedContainer}>
            <Typography variant="P_LG" color={colors.text.BRAND}>
              Uploaded
            </Typography>
            <MaterialCommunityIcons
              color={colors.text.BRAND}
              name="check-circle"
              size={24}
            />
          </View>
        ) : (
          <View style={styles.defaultContainer}>
            <Typography variant="P_LG" color={colors.text.DISABLED}>
              Upload {usedFor === "certificate" ? usedFor : fileName}
            </Typography>
            <MaterialCommunityIcons
              color={colors.text.ICON}
              name="cloud-upload"
              size={24}
            />
          </View>
        )}
      </Pressable>
      <BottomSheetModal
        maxHeight={"30%"}
        open={open}
        // hideCloseButton
        onClose={() => setOpen(false)}
        heading={heading}
      >
        {subheading && (
          <View
            style={{
              paddingHorizontal: spacing.MD,
              alignSelf: "center",
            }}
          >
            <Typography variant="P_MD" color={colors.text.PLACEHOLDER}>
              {subheading}
            </Typography>
          </View>
        )}
        <ScrollView
          horizontal
          style={{ flex: 1 }}
          contentContainerStyle={{
            marginTop: spacing.MD,
            flexDirection: "row",
            // TODO: Remove flex: 1 when enabling camera
            flex: 1,
            gap: spacing.MD,
            justifyContent: "center",
            paddingHorizontal: spacing.MD,
          }}
        >
          {/* <Pressable onPress={handleScanDocument}>
            <RoundedBgIcon
              name="camera-alt"
              size={32}
              color={colors.text.WHITE}
              supportText="Scan Document"
            />
          </Pressable> */}

          <Pressable onPress={handleImageUpload}>
            <RoundedBgIcon
              name="photo"
              size={32}
              color={colors.text.WHITE}
              supportText="Upload Image"
            />
          </Pressable>

          <Pressable onPress={handleDocumentUpload}>
            <RoundedBgIcon
              name="upload-file"
              size={32}
              color={colors.text.WHITE}
              supportText="Upload Document"
            />
          </Pressable>
        </ScrollView>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: borderRadius.XSM,
    overflow: "hidden",
  },
  fileNameContainer: {
    justifyContent: "center",
    width: 96,
    padding: 4,
    alignItems: "center",
    height: "100%",
    borderRightWidth: 1,
    borderRightColor: colors.border.DEFAULT,
    backgroundColor: colors.bg.SECONDARY,
  },
  inputContainer: {
    flex: 1,
    height: "100%",
    backgroundColor: colors.bg.PRIMARY,
  },
  uploadingWrapper: {
    position: "relative",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  progressBar: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    backgroundColor: colors.bg.BRAND_LIGHTEST,
  },
  uploadingText: {
    zIndex: 1,
  },
  defaultContainer: {
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 4,
  },
  uploadedContainer: {
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 4,
    backgroundColor: colors.bg.BRAND_LIGHTEST,
  },
});

function RoundedBgIcon({
  name,
  size,
  color,
  supportText,
}: {
  name: ComponentProps<typeof MaterialIcons>["name"];
  size: number;
  color: string;
  supportText?: string;
}) {
  return (
    <View
      style={{
        alignItems: "center",
      }}
    >
      <View
        style={{
          backgroundColor: colors.bg.BRAND,
          borderRadius: borderRadius.FULL,
          padding: spacing.MD,
        }}
      >
        <MaterialIcons name={name} size={size} color={color} />
      </View>
      {supportText && (
        <Typography
          variant="P_LG"
          fontWeight="SEMIBOLD"
          color={colors.text.PRIMARY}
        >
          {supportText}
        </Typography>
      )}
    </View>
  );
}
