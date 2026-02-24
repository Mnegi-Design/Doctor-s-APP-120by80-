import React, { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DefaultLoader, ItemSeparator } from "shared/components";
import { pageStyle } from "shared/styles";
import { useAuth } from "shared/hooks";

import {
  EmptyList,
  VitalDetails,
  mapPatientVitalsResponseToPatientVitalsData,
} from "../components";

import { useVisit } from "../hooks";

export function Vital() {
  const insets = useSafeAreaInsets();
  const { visitId } = useVisit().visitInfo;

  const [loading, setLoading] = useState(true);
  const [vitals, setVitals] = useState<
    ReturnType<typeof mapPatientVitalsResponseToPatientVitalsData>
  >([]);
  const { api } = useAuth();

  useEffect(() => {
    let isMounted = true;
    api
      .getPatientVitals(visitId.toString())
      .then((res) => {
        if (isMounted) {
          setVitals(mapPatientVitalsResponseToPatientVitalsData(res.vitals));
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error(err);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [visitId, api]);

  if (loading) {
    return <DefaultLoader message="Loading patient vitals..." />;
  }

  return (
    <View style={pageStyle.container}>
      <FlatList
        data={vitals}
        renderItem={({ item }) => <VitalDetails vital={item} />}
        ItemSeparatorComponent={ItemSeparator}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        ListEmptyComponent={<EmptyList message="No vitals found" />}
      />
    </View>
  );
}
