import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React from "react";

import { spacing } from "design-constants";
import { pageStyle } from "shared/styles";
import { Divider } from "shared/components";

import { ListItem, UserCard } from "../components";
import type { SettingsScreenProps, SettingsStackParamList } from "..";

type AddReviewDetailProps = SettingsScreenProps<"AddDetails">;

export const AddReviewDetail = ({ navigation }: AddReviewDetailProps) => {
  // TODO: get user details from the context
  const userInfo = {
    name: "Dr. Mahendra Singh",
    highestQualification: "MCh. Cardiac",
    affiliatedHospital: "Affiliated Hospital",
  };

  return (
    <SafeAreaView style={pageStyle.container}>
      <View style={{ gap: spacing.XLG }}>
        <UserCard userInfo={userInfo} />
        {/* TODO: This might have broken after implementation of the fragment below, check spacing */}
        <View style={{ gap: spacing.XXSM }}>
          {reviewList.map((item, index) => (
            <React.Fragment key={item.label}>
              <ListItem
                item={item}
                pressHandler={() => navigation.push(item.link)}
              />
              {index !== reviewList.length - 1 && <Divider size="light" />}
            </React.Fragment>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
};

// TODO: This review list items should be determined based on the
// user's profile completion status

// Ensure that the view is scrollable if the list item count increases
const reviewList = [
  // {
  //   label: "Fix review concerns",
  //   link: "FixReviewConcerns",
  //   leftIcon: true,
  // },
  {
    label: "Add bank account details",
    link: "BankDetails",
  },
  {
    label: "Add consultation schedule",
    link: "ScheduleDetails",
  },
  {
    label: "Add preferences",
    link: "Preferences",
  },
  {
    label: "Add fee details",
    link: "FeeDetails",
  },
] satisfies { label: string; link: keyof SettingsStackParamList }[];
