import { useState } from "react";
import { View, StyleSheet } from "react-native";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

import { DocumentViewer } from "./DocumentViewer";
import * as Card from "./Card";
import { capitalize } from "shared/helper";
import { colors, spacing } from "design-constants";
import { Button, Typography, Presentation } from "shared/components";

import type { PatientDocumentsResponse } from "data/api";

interface PatientDocument {
  id: number;
  title: string;
  date: string;
  url?: string;
  subtitle?: string;
  contentType?: string;
  name?: string;
}

export function mapPatientDocumentsResponseToPatientDocumentsData(
  documents: PatientDocumentsResponse["documents"]
): PatientDocument[] {
  return documents.map((d) => ({
    id: d.id,
    title: d.type,
    date: d.createdAt,
    url: d.attachments?.[0]?.url || "",
    subtitle: d.remark,
    contentType: d.attachments?.[0]?.type || "",
  }));
}

/**
 * The DocumentInfo component is used to display the information of a document
 * in a row format. It also contains the logic to handle the document viewer
 * modal, which displays the document in a modal when the user clicks on the
 * view button in case the file is an image or a pdf. Else the component
 * displays a download button which links to the document url provided and the
 * device natively handles the redirection to the file.
 */
export function DocumentInfo({ document }: { document: PatientDocument }) {
  const [isDocumentViewerVisible, setIsDocumentViewerVisible] = useState(false);
  let contentType = "unknown";
  if (document.contentType?.toLowerCase().startsWith("image")) {
    contentType = "image";
  } else if (
    document.contentType?.toLowerCase().startsWith("application/pdf")
  ) {
    contentType = "pdf";
  } else {
    contentType = "unknown";
  }

  return (
    <View>
      <View style={styles.tableRow}>
        <View style={styles.tableRowLabel}>
          <Card.Content>
            {document.title.split("_").map(capitalize).join(" ")}
          </Card.Content>
          {document.subtitle && (
            <Typography variant="L_MD" color={colors.text.LABEL}>
              {document.subtitle}
            </Typography>
          )}
        </View>
        {/* Table column for uploaded date */}
        <View style={styles.actionColumn}>
          <Presentation.VerticalLabelValue
            label="Uploaded"
            value={new Date(document.date).toLocaleDateString()}
          />
          <View>
            <Button
              variant="outline"
              size="small"
              label={contentType === "unknown" ? "Download" : "View"}
              onPress={async () => {
                if (contentType === "unknown") {
                  Linking.canOpenURL(document.url as string).then((canOpen) => {
                    if (canOpen) {
                      Linking.openURL(document.url as string);
                    } else {
                      // TODO: Report this issue to the backend
                      console.log("Cannot open URL: ", document.url);
                    }
                  });
                } else if (
                  !document.contentType?.includes("image") &&
                  document.url
                ) {
                  await WebBrowser.openBrowserAsync(document.url);
                } else {
                  setIsDocumentViewerVisible(true);
                }
              }}
            />
          </View>
        </View>
        {/* TODO: Remove the pdf handling here */}
        {contentType !== "unknown" && document.url && (
          <DocumentViewer
            visible={isDocumentViewerVisible}
            onClose={() => setIsDocumentViewerVisible(false)}
            contentType={
              document.contentType?.includes("image") ? "image" : "pdf"
            }
            source={document.url}
            enableInteractiveImage
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  actionColumn: {
    flexDirection: "row",
    gap: spacing.XLG,
  },
  tableRowLabel: {
    flex: 1,
  },
});
