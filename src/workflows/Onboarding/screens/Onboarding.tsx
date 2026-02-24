import React, { ComponentProps, useCallback } from "react";
import { StyleSheet, View, StatusBar, Platform } from "react-native";
import {
  Gesture,
  GestureDetector,
  Directions,
} from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { runOnJS } from "react-native-reanimated";

import { colors, spacing } from "design-constants";
import { OnboardingContent, PaginationIndicator } from "../components";

import type { OnboardingStackScreenProps } from "../types";

interface SlideData {
  id: string;
  title: string;
  subHeading: string;
  image: ComponentProps<typeof OnboardingContent>["img"];
}

const slides = [
  {
    id: "1",
    title: "Consult patients anytime anywhere",
    subHeading:
      "Consult patients anytime you have internet access. Grow your practice with insightful analytics.",
    image: require("../../../assets/images/onboarding/anytime_anywhere.webp"),
  },
  {
    id: "2",
    title: "Practice management simplified",
    subHeading:
      "Simplify your practice with automated reminders, digital record keeping and online follow-ups.",
    image: require("../../../assets/images/onboarding/practice_management.webp"),
  },
  {
    id: "3",
    title: "Flexible scheduling for emergencies",
    subHeading:
      "You control your availability. In case of emergencies, rescheduling is handled seamlessly.",
    image: require("../../../assets/images/onboarding/flexible_scheduling.webp"),
  },
  {
    id: "4",
    title: "Manage Your Practice Online",
    subHeading:
      "It’s a pleasure to meet you. We are excited that you’re here so let’s get started!",
    image: require("../../../assets/images/onboarding/manage_practice.webp"),
  },
] satisfies SlideData[];

export const Onboarding = ({
  route,
  navigation,
}: OnboardingStackScreenProps<"Onboarding">) => {
  const { index } = route.params;

  useFocusEffect(() => {
    const interval = setInterval(() => {
      if (index !== slides.length - 1) {
        navigation.push("Onboarding", { index: index + 1 });
      }
    }, 4_000);
    return () => clearInterval(interval);
  });

  const handleNext = useCallback(() => {
    if (index === slides.length - 1) return;
    navigation.push("Onboarding", { index: index + 1 });
  }, [index, navigation]);

  const handlePrev = useCallback(() => {
    if (index === 0) return;
    navigation.pop();
  }, [index, navigation]);

  // TODO: Add handling for Gesture.Pan using Gesture.Race as well
  const nextGesture = Gesture.Fling()
    .direction(Directions.LEFT)
    .onEnd((e) => {
      runOnJS(handleNext)();
    });

  const prevGesture = Gesture.Fling()
    .direction(Directions.RIGHT)
    .onEnd((e) => {
      runOnJS(handlePrev)();
    });

  return (
    <SafeAreaView style={styles.screenContainer}>
      <StatusBar backgroundColor={colors.bg.PRIMARY} barStyle={"default"} />
      <GestureDetector gesture={Gesture.Race(nextGesture, prevGesture)}>
        <View style={{ flex: 1 }} collapsable={false}>
          <OnboardingContent
            skipHandler={() =>
              navigation.push("Onboarding", { index: slides.length - 1 })
            }
            isLast={index === slides.length - 1}
            heading={slides[index].title}
            subHeading={slides[index].subHeading}
            img={slides[index].image}
            acCreationHandler={() => navigation.navigate("CreateAccount")}
            loginHandler={() => navigation.navigate("SignIn")}
          />
        </View>
      </GestureDetector>
      <PaginationIndicator currentPage={index} totalPages={slides.length} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.bg.PRIMARY,
    paddingHorizontal: spacing.MD,
    paddingBottom: Platform.OS === "android" ? spacing.XSM : 0,
  },
});
