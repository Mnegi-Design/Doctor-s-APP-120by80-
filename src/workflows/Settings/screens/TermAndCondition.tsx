import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import React from "react";
import { colors } from "design-constants";
import { Separator } from "shared/components/Separator";

// TODO: Move this to be in the shared folder, and have this be rendered as a
// modal type screen and have it be available as part of the root stack

export const TermAndCondition = () => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={colors.bg.PRIMARY}
        barStyle={"dark-content"}
      />
      <Separator factor={2} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          <Text>TermAndCondition</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.PRIMARY,
    paddingHorizontal: 16,
  },
});
