import React, { useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing } from "design-constants";
import {
  Button,
  Typography,
  // CustomBottomSheet,
  // BottomSheetHeader,
} from "shared/components";
import { pageStyle } from "shared/styles";
import { useSchedule, type Day, type ExistingSession } from "../hooks";

import { ScheduleList, ScheduleForm, FormButtons } from "../components";

export function ScheduleDetail() {
  const {
    schedule,
    submitSchedule,
    changeHandler,
    deleteSchedule,
    updateSchedule,
    editSchedule,
  } = useSchedule();

  const [isOpenForm, setIsOpenForm] = useState(false);
  const [selectedData, setSelectedData] = useState<
    ({ day: Day } & ExistingSession) | undefined
  >(undefined);

  const cancelHandler = () => {
    // this is being done only as a defensive measure, the new
    // creation process, (add schedule) already resets the form
    setSelectedData(undefined);
    editSchedule(undefined);
    setIsOpenForm(false);
  };

  const editHandler = (day: Day, slot: ExistingSession) => {
    setSelectedData({ day, ...slot });
    editSchedule(slot);
    setIsOpenForm(true);
  };

  return (
    <SafeAreaView style={pageStyle.container}>
      {schedule.loading ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              gap: spacing.XLG,
              paddingTop: spacing.MD,
            }}
            bounces={false}
          >
            <View style={{ gap: spacing.XSM }}>
              <Typography variant="P_MD" fontWeight="REGULAR">
                Add your weekly consultatoin schedule
              </Typography>
              <View
                style={{
                  justifyContent: "flex-end",
                  flexDirection: "row",
                }}
              >
                <Button
                  onPress={() => {
                    setSelectedData(undefined);
                    editSchedule(undefined);
                    setIsOpenForm(true);
                  }}
                  size="small"
                  label="Add schedule"
                />
              </View>
            </View>
            <ScheduleList editHandler={editHandler} schedule={schedule.data} />
          </ScrollView>
          {/* <CustomBottomSheet
              isOpen={isOpenForm}
              variant="LG"
              onClose={() => setIsOpenForm(false)}
            >
              <View
                style={[
                  { flex: 1, gap: spacing.HG },
                  { paddingHorizontal: spacing.MD, paddingTop: spacing.MD }, // this should be coming in from the bottom sheet component actually
                ]}
              >
                <View style={[{ gap: spacing.LG }]}>
                  <BottomSheetHeader
                    title={selectedData ? "Edit schedule" : "Add schedule"}
                    cancelHandler={cancelHandler}
                  />
                  <ScheduleForm
                    changeHandler={changeHandler}
                    deleteHandler={
                      selectedData
                        ? () => deleteSchedule(selectedData.id)
                        : () => {}
                    }
                    breakDuration={10}
                    averageConsultationDuration={12}
                    defaultData={selectedData}
                  />
                </View>
                <FormButtons
                  cancelHandler={cancelHandler}
                  disabled={schedule.isSubmitting || !schedule.canSubmit}
                  submitHandler={
                    selectedData
                      ? () => updateSchedule(selectedData.id)
                      : submitSchedule
                  }
                  submitLabel={
                    selectedData ? "Update schedule" : "Create schedule"
                  }
                />
              </View>
            </CustomBottomSheet> */}
        </>
      )}
    </SafeAreaView>
  );
}
