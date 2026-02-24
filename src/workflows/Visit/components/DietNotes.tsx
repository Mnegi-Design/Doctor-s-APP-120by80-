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
import type { ListDietNote } from "../hooks/VisitProvider";

const COUNT_PER_PAGE = 20; // For pagination

export function DietNotes({
  redirectHandler,
}: {
  /**
   * This is used to prevent in-place editing of the diet notes
   * when provided the user must first navigate to the correct screen where
   * this prop is not provided and then the user will be permitted to make edits.
   */
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const { isOnCall } = useVideoCall();
  const [showDietNoteSheet, setShowDietNoteSheet] = useState(false);

  const canEdit = typeof redirectHandler !== "function";
  const openSheet = () => {
    // ensures sheet doesn't open if redirectHandler is provided
    if (redirectHandler) return;
    setShowDietNoteSheet(true);
  };

  const submitDietNotes = (notes: ListDietNote[]) => {
    updateSubmissionData("dietNotes", notes);
    setShowDietNoteSheet(false);
  };

  return (
    <View style={{ gap: spacing.MD }}>
      <SegmentHeader
        headingText={canEdit ? "Diet notes" : "Diet advice"}
        infoMessage={
          canEdit
            ? "Select diet recommendations for the patient. You can search for diet notes and add multiple recommendations to the prescription."
            : undefined
        }
        buttonHandler={redirectHandler}
        buttonLabel="Edit"
        showButton={!canEdit}
        buttonIcon="pencil"
      />
      {submissionData.current.dietNotes.map((dietNote, index) => (
        <PressableInput
          key={index}
          placeholder={"Select diet note"}
          onPress={openSheet}
          value={dietNote?.note || undefined}
          icon={canEdit ? "expand-more" : undefined}
        />
      ))}

      {/* Avoid rendering the bottom sheet to minimize un-necessary loading */}
      {canEdit && (
        <>
          <PressableInput
            placeholder={"Add diet notes"}
            onPress={openSheet}
            icon="search"
          />

          <BottomSheetModal
            open={showDietNoteSheet}
            onClose={() => setShowDietNoteSheet(false)}
            heading="Select Diet Note"
            maxHeight={isOnCall ? "66%" : undefined}
            noOverlay={isOnCall}
          >
            <DietNoteSelectionForm
              onSubmit={submitDietNotes}
              currentDietNotes={submissionData.current.dietNotes}
            />
          </BottomSheetModal>
        </>
      )}
    </View>
  );
}

// --- DietNoteSelectionForm Component ---

function DietNoteSelectionForm({
  currentDietNotes,
  onSubmit,
}: {
  currentDietNotes?: ListDietNote[];
  onSubmit: (dietNote: ListDietNote[]) => void;
}) {
  const [searchString, setSearchString] = useState("");
  const [selectedDietNotes, setSelectedDietNotes] = useState<ListDietNote[]>(
    currentDietNotes || []
  );

  const updateDietNotes = (dietNote: ListDietNote) => {
    // if diet note is already selected, remove it
    const existsAt = selectedDietNotes.findIndex(
      (d) =>
        d?.id === dietNote.id ||
        d?.note.toLowerCase().trim() === dietNote.note.toLowerCase().trim()
    );
    if (existsAt !== -1) {
      // remove it
      setSelectedDietNotes((prev) => prev.filter((_, i) => i !== existsAt));
    } else {
      // add it
      setSelectedDietNotes((prev) => [...prev, dietNote]);
    }
  };

  const newId = () => `new-${Date.now()}`;

  // Handle adding a custom diet note
  const handleAddCustom = () => {
    if (!searchString) return; // Don't add empty string
    const customDietNote: ListDietNote = {
      id: newId(),
      note: searchString,
    };
    updateDietNotes(customDietNote); // Treat custom add as a selection
    setSearchString(""); // Clear search after adding custom
  };

  return (
    <View style={[pageStyle.container, { gap: spacing.MD }]}>
      <InputField
        id="diet-note-search"
        variant="medium"
        placeholder="Search diet notes"
        onChangeText={setSearchString}
        value={searchString}
        labelText="Find Diet Note"
      />

      {/* Display selected chips */}
      <View style={styles.chipContainer}>
        {selectedDietNotes.map((dietNote) => (
          <Chip
            key={dietNote.id}
            label={dietNote.note}
            state="checked"
            onClick={() => updateDietNotes(dietNote)} // Click chip to unselect
            rightIcon="close"
            accessibilityLabel={`Remove diet note ${dietNote.note}`}
          />
        ))}
      </View>

      {/* Diet Note List */}
      <DietNoteList
        searchString={searchString}
        searchKey="q"
        onSelection={updateDietNotes}
        emptyComponent={(loading) => (
          <EmptyComponent loading={loading}>
            <Button
              variant="text"
              label={`Add '${searchString}' as custom diet note`}
              onPress={handleAddCustom}
            />
          </EmptyComponent>
        )}
      />

      {/* Confirm Button */}
      <Button
        label={`Confirm ${
          selectedDietNotes.length > 1 ? "diet notes" : "diet note"
        }`}
        onPress={() => onSubmit(selectedDietNotes)}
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
        {loading ? "Loading diet notes..." : "No diet notes found"}
      </Typography>
      {children && children}
    </View>
  );
}

// --- DietNoteList Component ---

function DietNoteList({
  searchString,
  searchKey,
  onSelection,
  emptyComponent,
}: {
  searchString: string;
  searchKey: string;
  onSelection: (dietNote: { id: string | number; note: string }) => void;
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
    fetchDietNotes(true);
  };

  const [dietNotes, setDietNotes] = useState<
    Awaited<ReturnType<typeof api.getDietNotes>>["data"]
  >([]);

  // Fetch Diet Notes using actual API
  const fetchDietNotes = useCallback(
    async (append = false) => {
      const countPerPage = parseInt(
        queryParams.current.get("count-per-page") || COUNT_PER_PAGE.toString(),
        10
      );
      if (!isMounted.current) return;
      setLoading(true);
      api
        .getDietNotes(queryParams.current)
        .then((res) => {
          if (!isMounted.current) return;
          if (res.data.length < countPerPage) {
            setHasMoreData(false);
          } else {
            setHasMoreData(true);
          }
          setDietNotes((prev) => (append ? [...prev, ...res.data] : res.data));
        })
        .catch((error) => {
          if (!isMounted.current) return;
          console.error("Error fetching diet notes:", error);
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
    fetchDietNotes();
  }, [searchKey, searchString, fetchDietNotes, resetPage]);

  return (
    <FlatList
      data={dietNotes}
      renderItem={({ item }) => (
        <DietNoteItem
          dietNote={item}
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

function DietNoteItem({
  dietNote,
  clickHandler,
  isSelected,
}: {
  dietNote: ListDietNote;
  clickHandler: (dietNote: ListDietNote) => void;
  isSelected: boolean;
}) {
  return (
    <Pressable
      onPress={() => clickHandler(dietNote)}
      style={({ pressed }) => [
        styles.listItemPressable,
        pressed && { opacity: 0.7 },
        isSelected && styles.listItemSelected, // Style based on prop
      ]}
    >
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {dietNote.note}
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
});
