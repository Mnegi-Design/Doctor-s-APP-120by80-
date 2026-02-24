import { useState, useCallback, useEffect, useRef } from "react";
import { StyleSheet, View, Pressable, FlatList } from "react-native";

import { colors, spacing } from "design-constants";
import {
  Typography,
  InputField,
  Chip,
  Button,
  PressableInput,
} from "shared/components";
import { pageStyle } from "shared/styles";
import { useAuth } from "shared/hooks";

import { BottomSheetModal } from "./ui";
import { SegmentHeader } from "./SegmentHeader";
import { useVideoCall, useVisit } from "../hooks";
import type { ListTest } from "../hooks/VisitProvider";

const COUNT_PER_PAGE = 20; // For pagination

export function PathRadioTests({
  redirectHandler,
}: {
  /**
   * This is used to prevent in-place editing of the test codes
   * when provided the user must first navigate to the correct screen where
   * this prop is not provided and then the user will be permitted to make edits.
   */
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const { isOnCall } = useVideoCall();
  const [showTestSheet, setShowTestSheet] = useState(false);

  const canEdit = typeof redirectHandler !== "function";
  const openSheet = () => {
    if (redirectHandler) return;
    setShowTestSheet(true);
  };

  const submitTests = (tests: {
    pathology: ListTest[];
    radiology: ListTest[];
  }) => {
    updateSubmissionData("testingCodes", tests);
    setShowTestSheet(false);
  };

  const displayTests = (
    submissionData.current.testingCodes?.pathology || []
  ).concat(submissionData.current.testingCodes?.radiology || []);

  return (
    <View style={{ gap: spacing.MD }}>
      <SegmentHeader
        headingText={canEdit ? "Pathology & Radiology Tests" : "Tests advised"}
        infoMessage={
          canEdit
            ? "Select pathology and radiology tests for the patient. You can search for tests by name and add multiple tests to the prescription."
            : undefined
        }
        buttonHandler={redirectHandler}
        buttonLabel="Edit"
        showButton={!canEdit}
        buttonIcon="pencil"
      />
      {displayTests.length > 0 && (
        <View style={styles.chipContainer}>
          {displayTests.map((test) => (
            <Chip
              key={`${test.testType}-${test.id}`}
              label={test.testName}
              onClick={() => {}}
              state="checked"
            />
          ))}
        </View>
      )}

      {/* Avoid rendering the bottom sheet to minimize un-necessary loading */}
      {canEdit && (
        <>
          <PressableInput
            placeholder={"Add pathology & radiology tests"}
            onPress={openSheet}
            icon="search"
          />

          <BottomSheetModal
            open={showTestSheet}
            onClose={() => setShowTestSheet(false)}
            heading="Select Tests"
            maxHeight={isOnCall ? "66%" : undefined}
            noOverlay={isOnCall}
          >
            <TestSelectionForm
              onSubmit={submitTests}
              currentTests={submissionData.current.testingCodes}
            />
          </BottomSheetModal>
        </>
      )}
    </View>
  );
}

// --- TestSelectionForm Component ---

function TestSelectionForm({
  currentTests,
  onSubmit,
}: {
  currentTests?: {
    pathology: ListTest[];
    radiology: ListTest[];
  };
  onSubmit: (tests: { pathology: ListTest[]; radiology: ListTest[] }) => void;
}) {
  const [searchString, setSearchString] = useState("");
  const [selectedTab, setSelectedTab] = useState<"pathology" | "radiology">(
    "pathology"
  );
  const [selectedTests, setSelectedTests] = useState<{
    pathology: ListTest[];
    radiology: ListTest[];
  }>(() => {
    return {
      pathology: currentTests?.pathology || [],
      radiology: currentTests?.radiology || [],
    };
  });

  const updateTests = (test: ListTest, type: "pathology" | "radiology") => {
    // if test is already selected, remove it
    const existsAt = selectedTests[type].findIndex(
      (t) =>
        t?.id === test.id ||
        t?.testName.toLowerCase().trim() === test.testName.toLowerCase().trim()
    );
    if (existsAt !== -1) {
      // remove it
      setSelectedTests((prev) => ({
        ...prev,
        [type]: prev[type].filter((_, i) => i !== existsAt),
      }));
    } else {
      // add it
      setSelectedTests((prev) => ({
        ...prev,
        [type]: [...prev[type], test],
      }));
    }
  };

  const newId = () => `new-${Date.now()}`;

  // Handle adding a custom test
  const handleAddCustom = () => {
    if (!searchString) return; // Don't add empty string
    const customTest: ListTest = {
      id: newId(),
      testName: searchString,
      testType: selectedTab,
    };
    updateTests(customTest, selectedTab);
    setSearchString(""); // Clear search after adding custom
  };

  // Get current selected tests based on tab
  const currentSelectedTests = selectedTests[selectedTab];
  const totalSelectedCount =
    selectedTests.pathology.length + selectedTests.radiology.length;

  return (
    <View style={[pageStyle.container, { gap: spacing.MD }]}>
      <InputField
        id="test-search"
        variant="medium"
        placeholder="Search tests"
        onChangeText={setSearchString}
        value={searchString}
        labelText="Find Test"
      />

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <Pressable
          onPress={() => setSelectedTab("pathology")}
          style={[
            styles.tabButton,
            selectedTab === "pathology" && styles.tabButtonActive,
          ]}
        >
          <Typography
            variant="P_MD"
            color={
              selectedTab === "pathology"
                ? colors.text.PRIMARY
                : colors.text.PLACEHOLDER
            }
          >
            Pathology ({selectedTests.pathology.length})
          </Typography>
        </Pressable>
        <Pressable
          onPress={() => setSelectedTab("radiology")}
          style={[
            styles.tabButton,
            selectedTab === "radiology" && styles.tabButtonActive,
          ]}
        >
          <Typography
            variant="P_MD"
            color={
              selectedTab === "radiology"
                ? colors.text.PRIMARY
                : colors.text.PLACEHOLDER
            }
          >
            Radiology ({selectedTests.radiology.length})
          </Typography>
        </Pressable>
      </View>

      {/* Display selected chips for current tab */}
      {currentSelectedTests.length > 0 && (
        <View style={styles.chipContainer}>
          {currentSelectedTests.map((test) => (
            <Chip
              key={test.id}
              label={test.testName}
              state="checked"
              onClick={() => updateTests(test, selectedTab)}
              rightIcon="close"
              accessibilityLabel={`Remove test ${test.testName}`}
            />
          ))}
        </View>
      )}

      {/* Test List */}
      <TestList
        searchString={searchString}
        searchKey="q"
        testType={selectedTab}
        onSelection={(test) => updateTests(test, selectedTab)}
        emptyComponent={(loading) => (
          <EmptyComponent loading={loading}>
            <Button
              variant="text"
              label={`Add '${searchString}' as custom ${selectedTab} test`}
              onPress={handleAddCustom}
            />
          </EmptyComponent>
        )}
      />

      {/* Confirm Button */}
      <Button
        label={`Confirm ${
          totalSelectedCount > 1 ? "tests" : "test"
        } (${totalSelectedCount})`}
        onPress={() => onSubmit(selectedTests)}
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
        {loading ? "Loading tests..." : "No tests found"}
      </Typography>
      {children && children}
    </View>
  );
}

// --- TestList Component ---

function TestList({
  searchString,
  searchKey,
  testType,
  onSelection,
  emptyComponent,
}: {
  searchString: string;
  searchKey: string;
  testType: "pathology" | "radiology";
  onSelection: (test: ListTest) => void;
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

  const resetPage = useCallback(() => {
    queryParams.current.set("page", "1");
    setHasMoreData(true);
  }, []);

  // Fetch Tests using actual API and combine pathology and radiology tests
  const fetchTests = useCallback(
    async (append = false) => {
      const countPerPage = parseInt(
        queryParams.current.get("count-per-page") || COUNT_PER_PAGE.toString(),
        10
      );
      if (!isMounted.current) return;
      setLoading(true);

      // Add testType to query params
      const params = new URLSearchParams(queryParams.current);
      params.set("type", testType);

      api
        .getTestingCodes(params)
        .then((res) => {
          if (!isMounted.current) return;

          // Filter tests based on the selected tab type
          let filteredTests: ListTest[] = [];

          if (res.data[testType]) {
            filteredTests = res.data[testType].map((test) => ({
              id: test.id,
              testName: test.testName,
              testType: testType,
            }));
          }

          if (filteredTests.length < countPerPage) {
            setHasMoreData(false);
          } else {
            setHasMoreData(true);
          }
          setTests((prev) =>
            append ? [...prev, ...filteredTests] : filteredTests
          );
        })
        .catch((error) => {
          if (!isMounted.current) return;
          console.error("Error fetching tests:", error);
        })
        .finally(() => {
          if (!isMounted.current) return;
          setLoading(false);
        });
    },
    [api, testType]
  );

  const nextPage = () => {
    if (!hasMoreData || loading) return;
    const currentPage = parseInt(queryParams.current.get("page") || "1", 10);
    queryParams.current.set("page", (currentPage + 1).toString());
    fetchTests(true);
  };

  const [tests, setTests] = useState<ListTest[]>([]);

  useEffect(() => {
    queryParams.current.set(searchKey, searchString);
    resetPage();
    fetchTests();
  }, [searchKey, searchString, testType, fetchTests, resetPage]);

  return (
    <FlatList
      data={tests}
      renderItem={({ item }) => (
        <TestItem test={item} clickHandler={onSelection} isSelected={false} />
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

function TestItem({
  test,
  clickHandler,
  isSelected,
}: {
  test: ListTest;
  clickHandler: (test: ListTest) => void;
  isSelected: boolean;
}) {
  return (
    <Pressable
      onPress={() => clickHandler(test)}
      style={({ pressed }) => [
        styles.listItemPressable,
        pressed && { opacity: 0.7 },
        isSelected && styles.listItemSelected, // Style based on prop
      ]}
    >
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {test.testName}
      </Typography>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: colors.bg.SECONDARY, // Highlight selected items
  },
  tabContainer: {
    flexDirection: "row",
    gap: spacing.XSM,
    marginBottom: spacing.SM,
  },
  tabButton: {
    padding: spacing.XSM,
    borderBottomWidth: 2,
    borderColor: colors.border.DEFAULT,
  },
  tabButtonActive: {
    borderBottomColor: colors.text.PRIMARY,
  },
});
