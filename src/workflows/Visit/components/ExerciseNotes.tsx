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
import type { ListExercise } from "../hooks/VisitProvider";

const COUNT_PER_PAGE = 20; // For pagination

export function ExerciseNotes({
  redirectHandler,
}: {
  /**
   * This is used to prevent in-place editing of the exercise notes
   * when provided the user must first navigate to the correct screen where
   * this prop is not provided and then the user will be permitted to make edits.
   */
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const { isOnCall } = useVideoCall();
  const [showExerciseSheet, setShowExerciseSheet] = useState(false);

  const canEdit = typeof redirectHandler !== "function";
  const openSheet = () => {
    if (redirectHandler) return;
    setShowExerciseSheet(true);
  };

  const submitExercises = (exercises: ListExercise[]) => {
    updateSubmissionData("exerciseNotes", exercises);
    setShowExerciseSheet(false);
  };

  return (
    <View style={{ gap: spacing.MD }}>
      <SegmentHeader
        headingText={canEdit ? "Exercise notes" : "Exercise advice"}
        infoMessage={
          canEdit
            ? "Select exercises to recommend to the patient. You can search for exercises by name and add multiple exercises to the prescription."
            : undefined
        }
        buttonHandler={redirectHandler}
        buttonLabel="Edit"
        showButton={!canEdit}
        buttonIcon="pencil"
      />
      {submissionData.current.exerciseNotes.map((exercise, index) => (
        <PressableInput
          key={index}
          placeholder={"Select exercise"}
          onPress={openSheet}
          value={exercise?.name || undefined}
          icon={canEdit ? "expand-more" : undefined}
        />
      ))}

      {/* Avoid rendering the bottom sheet to minimize un-necessary loading */}
      {canEdit && (
        <>
          <PressableInput
            placeholder={"Add exercise notes"}
            onPress={openSheet}
            icon="search"
          />

          <BottomSheetModal
            open={showExerciseSheet}
            onClose={() => setShowExerciseSheet(false)}
            heading="Select Exercise"
            maxHeight={isOnCall ? "66%" : undefined}
            noOverlay={isOnCall}
          >
            <ExerciseSelectionForm
              onSubmit={submitExercises}
              currentExercises={submissionData.current.exerciseNotes}
            />
          </BottomSheetModal>
        </>
      )}
    </View>
  );
}

// --- ExerciseSelectionForm Component ---

function ExerciseSelectionForm({
  currentExercises,
  onSubmit,
}: {
  currentExercises?: ListExercise[];
  onSubmit: (exercises: ListExercise[]) => void;
}) {
  const [searchString, setSearchString] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<ListExercise[]>(
    currentExercises || []
  );

  const updateExercises = (exercise: ListExercise) => {
    // if exercise is already selected, remove it
    const existsAt = selectedExercises.findIndex(
      (e) =>
        e?.id === exercise.id ||
        e?.name.toLowerCase().trim() === exercise.name.toLowerCase().trim()
    );
    if (existsAt !== -1) {
      // remove it
      setSelectedExercises((prev) => prev.filter((_, i) => i !== existsAt));
    } else {
      // add it
      setSelectedExercises((prev) => [...prev, exercise]);
    }
  };

  const newId = () => `new-${Date.now()}`;

  // Handle adding a custom exercise
  const handleAddCustom = () => {
    if (!searchString) return; // Don't add empty string
    const customExercise: ListExercise = {
      id: newId(),
      name: searchString,
    };
    updateExercises(customExercise); // Treat custom add as a selection
    setSearchString(""); // Clear search after adding custom
  };

  return (
    <View style={[pageStyle.container, { gap: spacing.MD }]}>
      <InputField
        id="exercise-search"
        variant="medium"
        placeholder="Search exercise"
        onChangeText={setSearchString}
        value={searchString}
        labelText="Find Exercise"
      />

      {/* Display selected chips */}
      <View style={styles.chipContainer}>
        {selectedExercises.map((exercise) => (
          <Chip
            key={exercise.id}
            label={exercise.name}
            state="checked"
            onClick={() => updateExercises(exercise)} // Click chip to unselect
            rightIcon="close"
            accessibilityLabel={`Remove exercise ${exercise.name}`}
          />
        ))}
      </View>

      {/* Exercise List */}
      <ExerciseList
        searchString={searchString}
        searchKey="q"
        onSelection={updateExercises}
        emptyComponent={(loading) => (
          <EmptyComponent loading={loading}>
            <Button
              variant="text"
              label={`Add '${searchString}' as custom exercise`}
              onPress={handleAddCustom}
            />
          </EmptyComponent>
        )}
      />

      {/* Confirm Button */}
      <Button
        label={`Confirm ${
          selectedExercises.length > 1 ? "exercises" : "exercise"
        }`}
        onPress={() => onSubmit(selectedExercises)}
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
        {loading ? "Loading exercises..." : "No exercises found"}
      </Typography>
      {children && children}
    </View>
  );
}

// --- ExerciseList Component ---

function ExerciseList({
  searchString,
  searchKey,
  onSelection,
  emptyComponent,
}: {
  searchString: string;
  searchKey: string;
  onSelection: (exercise: {
    id: string | number;
    name: string;
    description?: string;
    attachments?: { type: string; url: string; name: string }[];
  }) => void;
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

  const nextPage = () => {
    if (!hasMoreData || loading) return;
    const currentPage = parseInt(queryParams.current.get("page") || "1", 10);
    queryParams.current.set("page", (currentPage + 1).toString());
    fetchExercises(true);
  };

  const [exercises, setExercises] = useState<
    Awaited<ReturnType<typeof api.getExercises>>["data"]
  >([]);

  // Fetch Exercises using actual API
  const fetchExercises = useCallback(
    async (append = false) => {
      const countPerPage = parseInt(
        queryParams.current.get("count-per-page") || COUNT_PER_PAGE.toString(),
        10
      );
      if (!isMounted.current) return;
      setLoading(true);
      api
        .getExercises(queryParams.current)
        .then((res) => {
          if (!isMounted.current) return;
          if (res.data.length < countPerPage) {
            setHasMoreData(false);
          } else {
            setHasMoreData(true);
          }
          setExercises((prev) => (append ? [...prev, ...res.data] : res.data));
        })
        .catch((error) => {
          if (!isMounted.current) return;
          console.error("Error fetching exercises:", error);
        })
        .finally(() => {
          if (!isMounted.current) return;
          setLoading(false);
        });
    },
    [api]
  );

  useEffect(() => {
    queryParams.current.set(searchKey, searchString);
    resetPage();
    fetchExercises();
  }, [searchKey, searchString, fetchExercises, resetPage]);

  return (
    <FlatList
      data={exercises}
      renderItem={({ item }) => (
        <ExerciseItem
          exercise={item}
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

function ExerciseItem({
  exercise,
  clickHandler,
  isSelected,
}: {
  exercise: ListExercise & { description?: string };
  clickHandler: (exercise: ListExercise) => void;
  isSelected: boolean;
}) {
  return (
    <Pressable
      onPress={() => clickHandler(exercise)}
      style={({ pressed }) => [
        styles.listItemPressable,
        pressed && { opacity: 0.7 },
        isSelected && styles.listItemSelected, // Style based on prop
      ]}
    >
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {exercise.name}
      </Typography>
      {exercise.description && exercise.description !== exercise.name && (
        <Typography variant="P_SM" color={colors.text.PLACEHOLDER}>
          {exercise.description}
        </Typography>
      )}
      {/* {exercise.attachments && exercise.attachments.length > 0 && (
        <Typography variant="P_XSM" color={colors.text.PLACEHOLDER}>
          {exercise.attachments.length} attachment
          {exercise.attachments.length > 1 ? "s" : ""}
        </Typography>
      )} */}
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
});
