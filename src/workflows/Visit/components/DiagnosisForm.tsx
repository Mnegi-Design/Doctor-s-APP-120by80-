import {
  useState,
  useCallback,
  useEffect,
  useRef,
  type ComponentProps,
} from "react";
import { StyleSheet, View, Pressable, FlatList } from "react-native";

import { colors, spacing } from "design-constants";
import {
  Typography,
  InputField,
  Chip,
  Button,
  PressableInput,
  StyledPicker,
} from "shared/components";
import { pageStyle } from "shared/styles";
import { useAuth } from "shared/hooks";

import { BottomSheetModal } from "./ui";
import { SegmentHeader } from "./SegmentHeader"; // Import SegmentHeader
import { useVideoCall, useVisit } from "../hooks";
import type { ListDiagnosis } from "../hooks";

const diagnosisOptions = [
  { label: "Provisional", value: "provisional", testID: "provisional" },
  { label: "Final", value: "final", testID: "final" },
  { label: "Differential", value: "differential", testID: "differential" },
];

const COUNT_PER_PAGE = 20; // For pagination

export function DiagnosisForm({
  redirectHandler,
}: {
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const { isOnCall } = useVideoCall();
  const [diagnosisType, setDiagnosisType] = useState<
    "provisional" | "final" | "differential"
  >(submissionData.current.diagnosis.diagnosisType || "provisional");
  const [selectedDiagnoses, setSelectedDiagnoses] = useState<ListDiagnosis[]>(
    submissionData.current.diagnosis.diagnoses || []
  );
  const [showDiagnosisSheet, setShowDiagnosisSheet] = useState(false);

  const canEdit = typeof redirectHandler !== "function";
  const openSheet = () => {
    if (!canEdit) return;
    setShowDiagnosisSheet(true);
  };
  const buttonProps: Omit<
    ComponentProps<typeof SegmentHeader>,
    "headingText"
  > = {
    buttonLabel: canEdit ? undefined : "Edit",
    buttonIcon: canEdit ? undefined : "pencil",
    showButton: canEdit ? false : true,
    buttonHandler: canEdit ? undefined : redirectHandler,
    infoMessage: canEdit
      ? "You can see your sharing preferences in the settings screen"
      : undefined,
  };

  const closeSheet = () => {
    setShowDiagnosisSheet(false);
  };

  const updateDiagnosisType = useCallback((newDiagnosesCount: number) => {
    if (newDiagnosesCount > 1) {
      setDiagnosisType("differential");
    } else {
      setDiagnosisType("provisional");
    }
  }, []);

  const updateDiagnoses = (diagnosis: ListDiagnosis) => {
    // if diagnosis is already selected, remove it
    const existsAt = selectedDiagnoses.findIndex(
      (d) =>
        d?.id === diagnosis.id ||
        d?.shortDesc.toLowerCase().trim() ===
          diagnosis.shortDesc.toLowerCase().trim()
    );
    if (existsAt !== -1) {
      // remove it
      setSelectedDiagnoses((prev) => {
        updateDiagnosisType(prev.length - 1);
        return prev.filter((_, i) => i !== existsAt);
      });
    } else {
      // add it
      setSelectedDiagnoses((prev) => {
        updateDiagnosisType(prev.length + 1);
        return [...prev, diagnosis];
      });
    }
    // TODO: Discuss once with the team and implement the handling
    // for maximum number of diagnoses permitted
  };

  useEffect(() => {
    updateSubmissionData("diagnosis", {
      diagnoses: selectedDiagnoses,
      diagnosisType,
    });
  }, [selectedDiagnoses, diagnosisType, updateSubmissionData]);

  return (
    <View style={{ gap: spacing.MD }}>
      <SegmentHeader headingText="Diagnosis" {...buttonProps} />
      {selectedDiagnoses.map((diagnosis, index) => (
        <PressableInput
          key={index}
          placeholder={"Select diagnosis"}
          onPress={openSheet}
          value={diagnosis?.shortDesc || undefined}
          icon={canEdit ? "expand-more" : undefined}
        />
      ))}
      {/* Only show the empty placeholder if the user can edit */}
      {canEdit && selectedDiagnoses.length < 3 && (
        <PressableInput
          placeholder={"Select diagnosis"}
          onPress={openSheet}
          icon="expand-more"
        />
      )}

      {/* Diagnosis Type selector */}
      {selectedDiagnoses.length === 1 && (
        <StyledPicker
          enabled={canEdit}
          labelText="Diagnosis Type"
          options={diagnosisOptions.filter((o) => o.value !== "differential")}
          selected={diagnosisType}
          onSelectionChange={(value) =>
            setDiagnosisType(value as "provisional" | "final")
          }
          keyExtractor={(item) => item.value}
          prompt="Select Diagnosis Type"
          placeholder="Select between provisional or final"
          formatRenderValue={(value) =>
            diagnosisOptions.find((i) => i.value === value)?.label || value
          }
        />
      )}
      <BottomSheetModal
        open={showDiagnosisSheet}
        onClose={closeSheet}
        heading="Select Diagnosis"
        maxHeight={isOnCall ? "66%" : undefined}
        noOverlay={isOnCall}
      >
        <DiagnosisSelectionForm
          currentDiagnoses={
            selectedDiagnoses.filter(Boolean) as NonNullable<ListDiagnosis>[]
          }
          onSelect={updateDiagnoses}
          closeSheet={closeSheet}
        />
      </BottomSheetModal>
    </View>
  );
}

// --- DiagnosisSelectionForm Component ---
// Uses the extracted DiagnosisCodeList

function DiagnosisSelectionForm({
  currentDiagnoses,
  onSelect,
  closeSheet,
}: {
  currentDiagnoses: NonNullable<ListDiagnosis>[];
  onSelect: (diagnoses: ListDiagnosis) => void;
  closeSheet: () => void;
}) {
  const [searchString, setSearchString] = useState("");
  const newId = () => `new-${Date.now()}`; // Simple unique ID generation

  // Handle selection coming from DiagnosisCodeList
  // Handle adding a custom diagnosis
  const handleAddCustom = () => {
    if (!searchString) return; // Don't add empty string
    const customDiagnosis: ListDiagnosis = {
      id: newId(),
      shortDesc: searchString,
    };
    onSelect(customDiagnosis); // Treat custom add as a selection
    setSearchString(""); // Clear search after adding custom
  };

  // Render component for empty list state
  return (
    <View style={[pageStyle.container, { gap: spacing.MD }]}>
      <InputField
        id="diagnosis-search"
        variant="medium"
        placeholder="Search diagnosis"
        onChangeText={setSearchString}
        value={searchString}
        labelText="Find Diagnosis"
      />

      {/* Display selected chips for differential */}
      <View style={styles.chipContainer}>
        {currentDiagnoses.map((diag) => (
          <Chip
            key={diag.id}
            label={diag.shortDesc}
            state="checked"
            onClick={() => onSelect(diag)} // Click chip to unselect
            rightIcon="close"
            accessibilityLabel={`Remove diagnosis ${diag.shortDesc}`}
          />
        ))}
      </View>

      {/* Use the extracted DiagnosisCodeList */}
      <DiagnosisCodeList
        searchString={searchString}
        searchKey="q"
        onSelection={onSelect}
        emptyComponent={(loading) => (
          <EmptyComponent loading={loading}>
            <Button
              variant="text"
              label={`Add '${searchString}' as custom diagnosis`}
              onPress={handleAddCustom}
            />
          </EmptyComponent>
        )}
      />

      {/* Confirm Button only for Differential */}

      <Button
        label={`Confirm ${
          currentDiagnoses.length > 1 ? "differential diagnoses" : "diagnosis"
        }`}
        onPress={closeSheet}
        style={{ marginTop: spacing.SM, marginBottom: spacing.XHG }}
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
        {loading ? "Loading diagnoses..." : "No diagnoses found"}
      </Typography>
      {children && children}
    </View>
  );
}

// --- DiagnosisCodeList Component (Extracted) ---

function DiagnosisCodeList({
  searchString,
  searchKey,
  onSelection,
  emptyComponent,
}: {
  searchString: string;
  searchKey: string;
  onSelection: (diagnosis: { id: string | number; shortDesc: string }) => void;
  emptyComponent: (loading: boolean) => React.ReactNode;
}) {
  const { api } = useAuth();
  const [loading, setLoading] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);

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
    const currentPage = parseInt(queryParams.current.get("page") || "1", 10);
    queryParams.current.set("page", (currentPage + 1).toString());
    fetchDiagnoses(true);
  };

  const [diagnoses, setDiagnoses] = useState<
    Awaited<ReturnType<typeof api.getMedicalDiagnosis>>["data"]
  >([]);

  useEffect(() => {
    queryParams.current.set(searchKey, searchString);
    resetPage();
    fetchDiagnoses();
  }, [searchKey, searchString]);

  // Fetch Diagnoses using actual API
  const fetchDiagnoses = useCallback(
    async (append = false) => {
      const countPerPage = parseInt(
        queryParams.current.get("count-per-page") || COUNT_PER_PAGE.toString(),
        10
      );
      if (!isMounted.current) return;
      setLoading(true);
      api
        .getMedicalDiagnosis(queryParams.current)
        .then((res) => {
          if (!isMounted.current) return;
          if (res.data.length < countPerPage) {
            setHasMoreData(false);
          } else {
            setHasMoreData(true);
          }
          setDiagnoses((prev) => (append ? [...prev, ...res.data] : res.data));
        })
        .catch((error) => {
          if (!isMounted.current) return;
          console.error("Error fetching diagnoses:", error);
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
      data={diagnoses}
      renderItem={({ item }) => (
        <DiagnosisItem
          diagnosis={item}
          clickHandler={onSelection}
          isSelected={false}
        />
      )}
      keyExtractor={(item) => item.id.toString()}
      onEndReachedThreshold={0.7}
      onEndReached={nextPage}
      ListEmptyComponent={() => emptyComponent(loading)} // Call with loading state
      style={styles.flatList}
      contentContainerStyle={styles.flatListContainer}
      keyboardShouldPersistTaps="handled"
    />
  );
}

function DiagnosisItem({
  diagnosis,
  clickHandler,
  isSelected,
}: {
  diagnosis: ListDiagnosis & { longDesc?: string };
  clickHandler: (diag: ListDiagnosis) => void;
  isSelected: boolean;
}) {
  return (
    <Pressable
      onPress={() => clickHandler(diagnosis)}
      style={({ pressed }) => [
        styles.listItemPressable,
        pressed && { opacity: 0.7 },
        isSelected && styles.listItemSelected, // Style based on prop
      ]}
    >
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {diagnosis.shortDesc}
      </Typography>
      {diagnosis.longDesc && diagnosis.longDesc !== diagnosis.shortDesc && (
        <Typography variant="P_SM" color={colors.text.PLACEHOLDER}>
          {diagnosis.longDesc}
        </Typography>
      )}
    </Pressable>
  );
}

// Removed topLeftRounded as defaultStyle now covers border radius

const styles = StyleSheet.create({
  // Removed diagnosis style (was for drag-and-drop)
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.XSM,
    marginBottom: spacing.SM,
  },
  flatList: {
    flex: 1, // Ensure FlatList takes space
  },
  flatListContainer: {
    gap: spacing.XSM,
    paddingBottom: spacing.XHG, // Ensure space for last item/loading indicator
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.MD,
    gap: spacing.SM,
  },
  listItemPressable: {
    padding: spacing.XSM,
    borderBottomWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  listItemSelected: {
    // TODO: Add PRIMARY_MUTED color to design constants
    backgroundColor: colors.bg.SECONDARY, // Highlight selected items
  },
});
