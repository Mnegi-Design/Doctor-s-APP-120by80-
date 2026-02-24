import React, { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DefaultLoader, ItemSeparator } from "shared/components";
import { pageStyle } from "shared/styles";
import { useAuth } from "shared/hooks";

import {
  DocumentInfo,
  EmptyList,
  mapPatientDocumentsResponseToPatientDocumentsData,
} from "../components";
import { useVisit } from "../hooks";

export function Documents() {
  const insets = useSafeAreaInsets();
  const { visitId } = useVisit().visitInfo;

  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<
    ReturnType<typeof mapPatientDocumentsResponseToPatientDocumentsData>
  >([]);
  const { api } = useAuth();

  useEffect(() => {
    let isMounted = true;
    api
      .getPatientDocuments(visitId.toString())
      .then((res) => {
        if (isMounted) {
          setDocuments(
            mapPatientDocumentsResponseToPatientDocumentsData(res.documents)
          );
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
    return <DefaultLoader message="Loading patient documents..." />;
  }

  return (
    <View style={pageStyle.container}>
      {/* TODO: Implement this once the api supports filtering
        <View style={styles.topStaticBar}>
          <DocumentHeader />
        </View> */}

      <FlatList
        data={documents}
        renderItem={({ item }) => <DocumentInfo document={item} />}
        ItemSeparatorComponent={ItemSeparator}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        ListEmptyComponent={<EmptyList message="No documents found" />}
      />
    </View>
  );
}
