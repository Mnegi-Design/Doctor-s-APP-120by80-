import { View, StyleSheet, Pressable } from "react-native";

import { colors, borderRadius, spacing } from "design-constants";
import { Typography } from "shared/components";

/**
 * TODO: Implement a method to check the status of the form filled
 * so far, that will allow for a more dynamic nav with the abilityt to
 * also indicate if the specific segment has any errors or is skipped
 * or incomplete.
 */
export function QuickNav({
  currentIndex,
  data,
}: {
  currentIndex: number;
  data: {
    label: string;
    navHandler: () => void;
  }[];
}) {
  const steps = data.length;

  return (
    <View style={{ flex: 1, flexDirection: "row" }}>
      {Array.from({ length: steps }).map((_, index) => {
        const isActive = index === currentIndex;
        const isLast = index === steps - 1;
        const isFirst = index === 0;

        return (
          <View key={index} style={{ flex: 1 }}>
            <Pressable onPress={data[index].navHandler}>
              <View
                style={{
                  alignSelf: isFirst
                    ? "flex-start"
                    : isLast
                    ? "flex-end"
                    : "center",
                }}
              >
                <Typography variant="L_LG" color={colors.text.PRIMARY}>
                  {data[index].label}
                </Typography>
              </View>
              <View style={graphicStyles.container}>
                {index !== 0 && <Line />}
                <Circle isActive={isActive} content={(index + 1).toString()} />
                {!isLast && <Line />}
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const graphicStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingVertical: spacing.XXSM,
  },
});

const circleStyles = StyleSheet.create({
  base: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.FULL,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  active: {
    backgroundColor: colors.bg.BRAND,
  },
  inactive: {
    backgroundColor: colors.bg.PRIMARY,
    borderWidth: 1,
    borderColor: colors.border.BRAND,
  },
});

function Circle({ isActive, content }: { isActive: boolean; content: string }) {
  return (
    <View
      style={[
        circleStyles.base,
        isActive ? circleStyles.active : circleStyles.inactive,
      ]}
    >
      <Typography
        variant="H_XXSM"
        color={isActive ? colors.text.WHITE : colors.text.BRAND}
      >
        {content}
      </Typography>
    </View>
  );
}

const lineStyles = StyleSheet.create({
  base: {
    height: 2,
    flex: 1,
    backgroundColor: colors.bg.BRAND,
  },
});

function Line() {
  return <View style={[lineStyles.base]} />;
}
