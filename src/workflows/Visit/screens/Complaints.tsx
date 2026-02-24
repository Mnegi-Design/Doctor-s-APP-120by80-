import { useEffect, useState, type ComponentProps } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DefaultLoader, ItemSeparator } from "shared/components";
import { pageStyle } from "shared/styles";

import {
  FilterComplaints,
  ComplaintHeader,
  ComplaintDetail,
  EmptyList,
} from "../components";
import { useVisit } from "../hooks";
import { useAuth } from "shared/hooks";
import type { PatientComplaintsResponse } from "data/api";

function mapComplaintResponseToComplaintData(
  complaint: PatientComplaintsResponse["complaints"][number]
) {
  return {
    id: complaint.id,
    title: complaint.title,
    duration: complaint.duration || "",
    status: complaint.currentStatus || "Active",
    progression: complaint.progression || "",
    onset: complaint.occurrence || "",
    associatedSymptoms: complaint.associatedSymptoms || "",
    summary: complaint.summary || "",
    // visits: 1, // TODO: Implement this once the api support is added
  };
}

export function Complaints() {
  const insets = useSafeAreaInsets();
  const { visitId } = useVisit().visitInfo;
  const { api } = useAuth();

  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<
    ComponentProps<typeof ComplaintDetail>["complaint"][]
  >([]);
  const [isOpenFilter, setIsOpenFilter] = useState(false);

  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    api.getPatientComplaints(visitId.toString()).then((res) => {
      if (isMounted) {
        setComplaints(res.complaints.map(mapComplaintResponseToComplaintData));
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [visitId]);

  if (loading) {
    return <DefaultLoader message="Loading patient complaints..." />;
  }

  return (
    <View style={pageStyle.container}>
      {/* TODO: Review this once the backend is ready */}
      {/* <View style={styles.topStaticBar}>
          <ComplaintHeader openFilter={() => setIsOpenFilter(true)} />
        </View> */}
      <FlatList
        data={complaints}
        renderItem={({ item }) => <ComplaintDetail complaint={item} />}
        ItemSeparatorComponent={ItemSeparator}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        ListEmptyComponent={<EmptyList message="No complaints found" />}
      />
      {/* <CustomBottomSheet
          isOpen={isOpenFilter}
          variant="LG"
          onClose={() => setIsOpenFilter(false)}
        >
          <FilterComplaints closeFilter={() => setIsOpenFilter(false)} />
        </CustomBottomSheet> */}
    </View>
  );
}
