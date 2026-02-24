import { useState, useRef, useEffect, useCallback } from "react";
import { View, Pressable, StyleSheet, FlatList } from "react-native";

import { Button, InputField, Typography } from "shared/components";
import { spacing, colors } from "design-constants";
import { pageStyle } from "shared/styles";
import { useAuth } from "shared/hooks";

import type { DrugResponse } from "data/api";

interface MedicineSearchProps {
  onMedicineSelect: (medicine: DrugResponse["data"][number]) => void;
  medName?: string;
  onAddMedicine: (medicine: string) => void;
}

export function MedicineSearch({
  onMedicineSelect,
  medName,
  onAddMedicine,
}: MedicineSearchProps) {
  const [searchString, setSearchString] = useState(medName || "");

  return (
    <View style={[pageStyle.container, { gap: spacing.MD }]}>
      {/* TODO: Add a clear option within the input field */}
      <View style={{ gap: spacing.XXSM }}>
        <InputField
          id="medicine-name"
          variant="medium"
          labelText="Medicine Name"
          placeholder="Search medicine"
          onChangeText={setSearchString}
          rightIcon="magnify"
          value={searchString}
        />
        <View
          style={{
            flexDirection: "row-reverse",
            alignSelf: "stretch",
          }}
        >
          {searchString && (
            <Button
              variant="text"
              onPress={() => setSearchString("")}
              label="Clear"
              size="small"
            />
          )}
        </View>
      </View>
      <MedicineList
        searchString={searchString}
        onSelection={onMedicineSelect}
        emptyComponent={(loading) => <EmptyComponent loading={loading} />}
        footerComponent={() => (
          <View style={{ paddingTop: spacing.LG }}>
            <Button
              variant="text"
              onPress={() => onAddMedicine(searchString)}
              disabled={searchString.trim().length === 0}
              label={`Add medicine "${searchString}"`}
            />
            <Typography
              variant="L_MD"
              fontWeight="REGULAR_ITALIC"
              color={colors.text.PLACEHOLDER}
              style={{ textAlign: "center" }}
            >
              Add complete medicine name (including form and strength) before
              tapping
            </Typography>
          </View>
        )}
      />
    </View>
  );
}

function MedicineItem({
  medicine,
  clickHandler,
}: {
  medicine: DrugResponse["data"][0];
  clickHandler: (arg0: DrugResponse["data"][0]) => void;
}) {
  return (
    <Pressable
      onPress={() => clickHandler(medicine)}
      style={({ pressed }) => [
        styles.medicineItem,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {medicine.drug_name}
      </Typography>
    </Pressable>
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
        {loading ? "Loading medicines..." : "No medicines found"}
      </Typography>
      {children && children}
    </View>
  );
}

const COUNT_PER_PAGE = 20;

/**
 * A list of medicines that can be searched and selected on through
 * the props provided.
 */
function MedicineList({
  searchString,
  onSelection,
  emptyComponent,
  footerComponent,
}: {
  searchString: string;
  onSelection: (medicine: DrugResponse["data"][number]) => void;
  emptyComponent: (loading: boolean) => React.ReactNode;
  footerComponent: () => React.ReactNode;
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

  const resetPage = useCallback(() => {
    queryParams.current.set("page", "1");
    setHasMoreData(true);
  }, []);

  const nextPage = () => {
    if (!hasMoreData || loading) return;
    // TODO: Implement a check until the backend provides
    // complete data details of the complaint counts to ensure
    // further requests are prevented when empty data is returned
    const currentPage = parseInt(queryParams.current.get("page") || "1", 10);
    queryParams.current.set("page", (currentPage + 1).toString());
    fetchMedicines(true);
  };

  const [medicines, setMedicines] = useState<
    Awaited<ReturnType<typeof api.searchMedicine>>["data"]
  >([]);

  // Function to fetch complaints
  const fetchMedicines = useCallback(
    async (append = false) => {
      const countPerPage = parseInt(
        queryParams.current.get("count-per-page") || COUNT_PER_PAGE.toString(),
        10
      );
      if (!isMounted.current) return;
      setLoading(true);
      api
        .searchMedicine(queryParams.current)
        .then((res) => {
          if (!isMounted.current) return;
          if (res.data.length < countPerPage) {
            setHasMoreData(false);
          } else {
            setHasMoreData(true);
          }
          setMedicines((prev) => (append ? [...prev, ...res.data] : res.data));
        })
        .catch((error) => {
          if (!isMounted.current) return;
          console.error("Error fetching medicines:", error);
        })
        .finally(() => {
          if (!isMounted.current) return;
          setLoading(false);
        });
    },
    [api]
  );

  useEffect(() => {
    queryParams.current.set("term", searchString);
    resetPage();
    fetchMedicines();
  }, [searchString, resetPage, fetchMedicines]);

  return (
    <FlatList
      data={medicines}
      renderItem={({ item }) => (
        <MedicineItem medicine={item} clickHandler={onSelection} />
      )}
      contentContainerStyle={styles.flatListContainer}
      // This issue is due to the mismanagement of data in the
      // staging backend
      keyExtractor={(item) =>
        `${item.id.toString()}_${item.is_temp.toString()}`
      }
      // onEndReachedThreshold={0.7}
      // onEndReached={() => {
      //   if (!loading) {
      //     nextPage();
      //   }
      // }}
      ListFooterComponent={footerComponent}
      ListEmptyComponent={() => emptyComponent(loading)}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  flatListContainer: {
    gap: spacing.XSM,
    paddingBottom: spacing.XHG,
  },
  medicineItem: {
    padding: spacing.XSM,
    borderBottomWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.MD,
    gap: spacing.SM,
  },
});
