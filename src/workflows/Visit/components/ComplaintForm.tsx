import React, { useState, useEffect, useCallback, useRef } from "react";
import { View, StyleSheet, Pressable, FlatList } from "react-native";
import { formatDistanceToNowStrict } from "date-fns";

import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import {
  Button,
  Typography,
  InputField,
  Chip,
  PressableInput,
  StyledPicker,
  Toast,
} from "shared/components";
import {
  useComplaintsForm,
  validations as complaintValidations,
} from "../hooks/useComplaint";
import { BottomSheetModal, PrimarySecondaryButton } from "./ui";
import { pageStyle } from "shared/styles";
import { useAuth } from "shared/hooks";
import { subDays, subMonths, subWeeks, subYears } from "date-fns";

import type { MedicalComplaintsResponse } from "data/api/types";
import type { WorkingComplaint } from "../hooks/useComplaint";
import { useVideoCall } from "../hooks/VideoCallProvider";

const durationTypes = [
  { label: "Days", value: "days", testID: "days" },
  { label: "Weeks", value: "weeks", testID: "weeks" },
  { label: "Months", value: "months", testID: "months" },
  { label: "Years", value: "years", testID: "years" },
];

const RenderComplaintRow = ({
  label,
  isDeleted,
  onDeleteToggle,
}: {
  label: string;
  isDeleted: boolean;
  onDeleteToggle: () => void;
}) => (
  <View style={styles.listItem}>
    <View style={styles.content}>
      <Typography
        variant="P_MD"
        fontWeight="MEDIUM"
        color={colors.text.PRIMARY}
        style={isDeleted ? { textDecorationLine: "line-through" } : undefined}
      >
        {label}
      </Typography>
    </View>
    <MaterialIcons
      name={isDeleted ? "undo" : "delete"}
      onPress={onDeleteToggle}
      size={32}
      accessibilityLabel={isDeleted ? "undo icon" : "delete icon"}
      color={isDeleted ? colors.text.PRIMARY : colors.text.ERROR}
    />
  </View>
);

export function ComplaintForm({
  closeForm,
  submitHandler,
}: {
  closeForm: () => void;
  submitHandler: (current: WorkingComplaint[]) => void;
}) {
  const { isOnCall } = useVideoCall();
  const [showNewComplaintSheet, setShowNewComplaintSheet] = useState(false);
  const {
    formComplaints,
    toggleDelete,
    addNewComplaint,
    checkValidations,
    canCloseForm,
    resetForm,
  } = useComplaintsForm();

  const timerId = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.list}>
        {formComplaints.map((complaint, index) => (
          <RenderComplaintRow
            key={complaint.id}
            label={`${complaint.title} - ${complaint.duration}`}
            isDeleted={complaint.deleted}
            onDeleteToggle={() => toggleDelete(index)}
          />
        ))}
      </View>
      <View>
        <PressableInput
          placeholder="Select Complaint"
          onPress={() => setShowNewComplaintSheet(true)}
          icon="expand-more"
        />
      </View>
      <PrimarySecondaryButton
        primary={{
          label: "Save complaints",
          onPress: () => {
            if (checkValidations()) {
              submitHandler(formComplaints);
            } else {
              Toast.show({
                type: "error",
                text1: "Invalid duration details",
                text2:
                  "Please enter only digits in duration and select from the duration type",
              });
            }
          },
        }}
        secondary={{
          label: "Cancel",
          onPress: () => {
            if (canCloseForm()) {
              closeForm();
            } else {
              const waitPeriod = 3000;
              timerId.current = setTimeout(() => {
                resetForm();
                closeForm();
              }, waitPeriod);

              Toast.show({
                type: "info",
                text1: "Unsaved changed",
                text2: "Closing form without saving, tap to cancel",
                visibilityTime: waitPeriod,
                onPress: () => {
                  timerId.current && clearTimeout(timerId.current);
                  Toast.hide();
                },
              });
            }
          },
        }}
      />
      <BottomSheetModal
        open={showNewComplaintSheet}
        onClose={() => setShowNewComplaintSheet(false)}
        heading="Add complaint"
        maxHeight={isOnCall ? "66%" : undefined}
        noOverlay={isOnCall}
      >
        <SelectionForm
          addNewComplaint={addNewComplaint}
          closeForm={() => setShowNewComplaintSheet(false)}
          currentComplaints={formComplaints}
        />
      </BottomSheetModal>
    </View>
  );
}

const COUNT_PER_PAGE = 20;

/**
 * A ListComplaint is a complaint which is either selected from the
 * complaints list or is added as a custom complaint, it is the minimum
 * set of information required to define a new complaint.
 */
interface ListComplaint {
  id: number | string;
  title: string;
}

function SelectionForm({
  addNewComplaint,
  closeForm,
  currentComplaints,
}: {
  addNewComplaint: ReturnType<typeof useComplaintsForm>["addNewComplaint"];
  closeForm: () => void;
  currentComplaints: ReturnType<typeof useComplaintsForm>["formComplaints"];
}) {
  const [searchString, setSearchString] = useState("");
  const [selectedComplaint, setSelectedComplaint] =
    useState<ListComplaint | null>(null);

  const handleComplaintSelect = (complaint: ListComplaint) => {
    setSelectedComplaint(complaint);
  };

  const handleClearComplaint = () => {
    setSelectedComplaint(null);
  };

  const handleAddComplaint = (startDate: string) => {
    if (selectedComplaint?.title) {
      addNewComplaint(selectedComplaint.title, startDate, selectedComplaint.id);
      setSelectedComplaint(null);
      closeForm();
    } else {
      // should not happen
      // TODO: raise an error and report to error reporting service
      throw new Error("Selected complaint is not found");
    }
  };

  if (selectedComplaint) {
    const existingComplaintIndex = complaintValidations.findComplaintIndex(
      currentComplaints,
      selectedComplaint
    );
    return (
      <View style={[pageStyle.container, { gap: spacing.MD }]}>
        <ComplaintFormSimplified
          complaint={selectedComplaint}
          onClearComplaint={handleClearComplaint}
          onSubmit={handleAddComplaint}
          existingComplaint={
            existingComplaintIndex !== -1
              ? currentComplaints[existingComplaintIndex]
              : undefined
          }
        />
      </View>
    );
  }

  return (
    <View style={[pageStyle.container, { gap: spacing.MD }]}>
      <InputField
        id="complaint"
        variant="medium"
        labelText="Complaint"
        placeholder="Search complaint"
        onChangeText={setSearchString}
        value={searchString}
      />
      <ComplaintList
        searchString={searchString}
        searchKey="q"
        onSelection={(complaint) =>
          handleComplaintSelect({
            ...complaint,
            title: complaint.english || complaint.name || "",
          })
        }
        emptyComponent={(loading: boolean) => (
          <EmptyComponent loading={loading}>
            <Button
              variant="text"
              label={`Add '${searchString}' as custom complaint`}
              onPress={() => {
                handleComplaintSelect({
                  id: `new-${Date.now()}`,
                  title: searchString,
                });
              }}
            />
          </EmptyComponent>
        )}
      />
    </View>
  );
}

function EmptyComponent({
  loading,
  children,
}: {
  loading: boolean;
  children?: React.ReactNode;
}) {
  return (
    <View style={styles.emptyContainer}>
      <Typography variant="P_MD" color={colors.text.PLACEHOLDER}>
        {loading ? "Loading complaints..." : "No complaints found"}
      </Typography>
      {children && children}
    </View>
  );
}

/**
 * This is the form which is rendered once the user selects a complaint
 * from the list of complaints. This form allows for the user to add
 * details about the complaint like duration and duration type before
 * providing them to the parent component through the `onSubmit` prop.
 */
export function ComplaintFormSimplified({
  complaint,
  onClearComplaint,
  onSubmit,
  existingComplaint,
}: {
  complaint: ListComplaint;
  onClearComplaint: () => void;
  onSubmit: (startDate: string) => void;
  existingComplaint?: ReturnType<
    typeof useComplaintsForm
  >["formComplaints"][number];
}) {
  const { startDate } = existingComplaint || {};
  const strDate = startDate ? formatDistanceToNowStrict(startDate) : "";
  const [state, setState] = useState({
    duration: strDate.split(" ")[0] || "",
    durationType: strDate.split(" ")[1] || "days",
  });

  return (
    <View style={{ gap: spacing.SM }}>
      <View>
        <Chip
          label={complaint.title}
          state="checked"
          onClick={onClearComplaint}
          rightIcon="close"
          accessibilityLabel={`Remove complaint ${complaint.title}`}
        />
      </View>
      <View style={styles.durationContainer}>
        <View style={{ flex: 1 }}>
          <InputField
            id="duration"
            labelText="Duration"
            placeholder="Duration"
            inputMode="numeric"
            onChangeText={(text) =>
              setState((prev) => ({ ...prev, duration: text }))
            }
            value={state.duration}
            variant="medium"
            errorMessage={
              state.duration.length > 0 &&
              (isNaN(parseInt(state.duration, 10)) ||
                state.duration.replaceAll(new RegExp(/[^0-9]/g), "").length !==
                  state.duration.length)
                ? "Only numbers are permitted"
                : undefined
            }
          />
        </View>
        <View style={{ flex: 1 }}>
          <StyledPicker
            options={durationTypes}
            keyExtractor={(item) => item.value}
            labelText="Duration Type"
            selected={state.durationType}
            onSelectionChange={(value) =>
              setState((prev) => ({ ...prev, durationType: value }))
            }
            prompt="Select duration type"
            placeholder="Select"
            formatRenderValue={(value) =>
              durationTypes.find((item) => item.value === value)?.label || ""
            }
          />
        </View>
      </View>
      <Button
        disabled={
          !state.duration ||
          Number.isNaN(parseInt(state.duration, 10)) ||
          !state.durationType
        }
        label="Add complaint"
        onPress={() =>
          onSubmit(constructStartDate(state.duration, state.durationType))
        }
      />
    </View>
  );
}

function constructStartDate(duration: string, durationType: string) {
  const durationNumber = parseInt(duration, 10);
  switch (durationType) {
    case "days":
      return subDays(new Date(), durationNumber).toISOString();
    case "weeks":
      return subWeeks(new Date(), durationNumber).toISOString();
    case "months":
      return subMonths(new Date(), durationNumber).toISOString();
    case "years":
      return subYears(new Date(), durationNumber).toISOString();
    default:
      throw new Error("Invalid duration type");
  }
}

function ComplaintItem({
  complaint,
  clickHandler,
}: {
  complaint: MedicalComplaintsResponse["data"][0];
  clickHandler: (arg0: MedicalComplaintsResponse["data"][0]) => void;
}) {
  return (
    <Pressable
      onPress={() => clickHandler(complaint)}
      style={({ pressed }) => [
        styles.complaintItem,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {complaint.english || complaint.name}
      </Typography>
    </Pressable>
  );
}

/**
 * A list of complaints that can be searched and selected on through
 * the props provided.
 *
 * TODO: This component will have to be made into a generic list
 * component that can provide the same functionality for any list of
 * items that can be searched on and selected from.
 */
function ComplaintList({
  searchString,
  searchKey,
  onSelection,
  emptyComponent,
}: {
  searchString: string;
  searchKey: string;
  onSelection: (arg0: MedicalComplaintsResponse["data"][number]) => void;
  emptyComponent: (loading: boolean) => React.ReactNode;
}) {
  const { api } = useAuth();
  const [loading, setLoading] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  // have a ref to avoid updating state on an unmounted component
  const isMounted = useRef(true);
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const queryParams = useRef(
    new URLSearchParams({
      "count-per-page": COUNT_PER_PAGE.toString(),
      page: "1",
    })
  );

  const resetPage = () => {
    queryParams.current.set("page", "1");
    setHasMoreData(true);
  };

  const nextPage = () => {
    if (!hasMoreData || loading) return;
    // TODO: Implement a check until the backend provides
    // complete data details of the complaint counts to ensure
    // further requests are prevented when empty data is returned
    const currentPage = parseInt(queryParams.current.get("page") || "1", 10);
    queryParams.current.set("page", (currentPage + 1).toString());
    fetchComplaints(true);
  };

  const [complaints, setComplaints] = useState<
    Awaited<ReturnType<typeof api.getMedicalComplaints>>["data"]
  >([]);

  useEffect(() => {
    queryParams.current.set(searchKey, searchString);
    resetPage();
    fetchComplaints();
  }, [searchKey, searchString]);

  // Function to fetch complaints
  const fetchComplaints = useCallback(
    async (append = false) => {
      const countPerPage = parseInt(
        queryParams.current.get("count-per-page") || COUNT_PER_PAGE.toString(),
        10
      );
      if (!isMounted.current) return;
      setLoading(true);
      api
        .getMedicalComplaints(queryParams.current)
        .then((res) => {
          if (!isMounted.current) return;
          if (res.data.length < countPerPage) {
            setHasMoreData(false);
          } else {
            setHasMoreData(true);
          }
          setComplaints((prev) => (append ? [...prev, ...res.data] : res.data));
        })
        .catch((error) => {
          if (!isMounted.current) return;
          console.error("Error fetching complaints:", error);
        })
        .finally(() => {
          if (!isMounted.current) return;
          setLoading(false);
        });
    },
    [api]
  );

  return (
    <FlatList
      data={complaints}
      renderItem={({ item }) => (
        <ComplaintItem complaint={item} clickHandler={onSelection} />
      )}
      contentContainerStyle={styles.flatListContainer}
      keyExtractor={(item) => item.id.toString()}
      onEndReachedThreshold={0.7}
      onEndReached={() => {
        if (!loading) {
          nextPage();
        }
      }}
      ListEmptyComponent={() => emptyComponent(loading)}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.SM,
    width: "100%",
  },
  list: { gap: spacing.XSM },
  listItem: {
    flexDirection: "row",
    gap: spacing.MD,
    alignItems: "center",
    alignSelf: "stretch",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: 0,
  },
  durationContainer: { flexDirection: "row", gap: spacing.XSM },
  complaintItem: {
    padding: spacing.XSM,
    borderBottomWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  flatListContainer: {
    gap: spacing.XSM,
    paddingBottom: spacing.XHG,
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.MD,
    gap: spacing.SM,
  },
});
