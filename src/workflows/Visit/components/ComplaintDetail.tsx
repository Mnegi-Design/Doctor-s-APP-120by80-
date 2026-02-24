import { StyleSheet, View } from "react-native";
import { colors, spacing } from "design-constants";
import { Presentation, Typography } from "shared/components";

interface Complaint {
  id: number;
  duration?: string;
  progression?: string;
  status?: string;
  onset?: string;
  title: string;
  associatedSymptoms?: string;
  summary?: string;
}

interface ComplaintDetailProps {
  complaint: Complaint;
}

export function ComplaintDetail({ complaint }: ComplaintDetailProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Typography variant="P_MD" color={colors.text.PRIMARY}>
            {complaint.title}
          </Typography>
        </View>
        <View style={styles.specificsContainer}>
          <Presentation.VerticalLabelValue
            label="Duration"
            value={complaint.duration || "-"}
          />
          <Presentation.VerticalLabelValue
            label="Progression"
            value={complaint.progression || "-"}
          />
          <Presentation.VerticalLabelValue
            label="Status"
            value={complaint.status || "-"}
          />
          <Presentation.VerticalLabelValue
            label="Onset"
            value={complaint.onset || "-"}
          />
        </View>
      </View>
      {complaint.associatedSymptoms && (
        <Typography variant="P_MD" color={colors.text.PRIMARY}>
          <Typography
            variant="P_MD"
            fontWeight="REGULAR_ITALIC"
            style={{ textDecorationLine: "underline" }}
            color={colors.text.LABEL}
          >
            Associated Symptoms
          </Typography>
          {`: `}
          {complaint.associatedSymptoms}
        </Typography>
      )}
      {complaint.summary && (
        <Typography variant="P_MD" color={colors.text.PLACEHOLDER}>
          <Typography
            variant="P_MD"
            fontWeight="REGULAR_ITALIC"
            color={colors.text.LABEL}
            style={{ textDecorationLine: "underline" }}
          >
            Summary
          </Typography>
          {`: `}
          {complaint.summary}
        </Typography>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignSelf: "stretch",
    alignItems: "flex-start",
    gap: spacing.MD,
    paddingVertical: spacing.XSM,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    justifyContent: "space-between",
  },
  specificsContainer: {
    flexDirection: "row",
    gap: spacing.SM,
  },
});
