import React, { useState, useEffect } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip, DefaultLoader, ItemSeparator } from "shared/components";
import { spacing } from "design-constants";
import { useAuth } from "shared/hooks";
import { pageStyle } from "shared/styles";

import {
  EmptyList,
  VisitSummary,
  mapVisitSummaryResponseToVisitSummaryData,
} from "../components";
import { useVisit } from "../hooks";

export function DoctorNotes() {
  const insets = useSafeAreaInsets();
  const { visitId } = useVisit().visitInfo;
  const { api } = useAuth();

  const [showNoteOnly, setShowNoteOnly] = useState(false);
  const [visitData, setVisitData] = useState<
    ReturnType<typeof mapVisitSummaryResponseToVisitSummaryData>[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    api
      .getVisitSummary(visitId.toString())
      .then((res) => {
        if (isMounted) {
          setVisitData(
            res.visits.map(mapVisitSummaryResponseToVisitSummaryData)
          );
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.log("err:", err);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [visitId]);

  // TODO: This should be made into a Filter row component which handles
  // the row scrolling appropriately.
  const ListHeader: React.FC = () => (
    <View style={{ width: "30%", paddingVertical: spacing.SM }}>
      <Chip
        label="Notes only"
        state={showNoteOnly ? "checked" : "unchecked"}
        onClick={() => setShowNoteOnly((n) => !n)}
        rightIcon="close"
      />
    </View>
  );

  if (loading) {
    return <DefaultLoader message="Loading doctor notes..." />;
  }

  return (
    <View style={pageStyle.container}>
      <ListHeader />
      <FlatList
        data={visitData}
        renderItem={({ item }) => (
          <VisitSummary showNoteOnly={showNoteOnly} visit={item} />
        )}
        ItemSeparatorComponent={ItemSeparator}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        ListEmptyComponent={<EmptyList message="No visit details found" />}
      />
    </View>
  );
}
