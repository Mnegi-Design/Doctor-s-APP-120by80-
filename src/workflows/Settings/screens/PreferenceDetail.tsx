import { ActivityIndicator, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { spacing } from "design-constants";
import { pageStyle } from "shared/styles";
import { Button } from "shared/components";

import { PreferenceDetailForm } from "../components";
import { usePreferencesForm } from "../hooks";

export const PreferenceDetail = () => {
  const { preferenceDetails, changeHandler, submitPreferences } =
    usePreferencesForm();

  // TODO: on successful submission a message should be shown to the user

  return (
    <SafeAreaView style={pageStyle.container}>
      {preferenceDetails.loading ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: spacing.MD }}
          >
            <PreferenceDetailForm
              changeHandler={changeHandler}
              preferenceData={preferenceDetails.data}
            />
          </ScrollView>
          <Button
            disabled={
              !preferenceDetails.canSubmit || preferenceDetails.isSubmitting
            }
            onPress={() => {
              submitPreferences();
            }}
            size="medium"
            label="Save preferences"
          />
        </>
      )}
    </SafeAreaView>
  );
};
