import { colors, spacing } from "design-constants";
import { View, StyleSheet } from "react-native";
import { Avatar, Typography } from "shared/components";

export function UserCard({
  userInfo,
}: {
  userInfo: {
    name: string;
    highestQualification: string;
    affiliatedHospital: string;
  };
}) {
  return (
    <View style={styles.container}>
      <Avatar
        size="LG"
        source={require("../../../assets/images/dummyImage.png")}
        shape="square"
      />
      <View style={{ justifyContent: "space-between" }}>
        <Typography variant="H_XSM" fontWeight="MEDIUM">
          {userInfo.name}
        </Typography>
        <View>
          <Typography
            variant="P_LG"
            fontWeight="MEDIUM"
            color={colors.text.LABEL}
          >
            {userInfo.highestQualification}
          </Typography>

          <Typography
            variant="P_LG"
            fontWeight="MEDIUM"
            color={colors.text.LABEL}
          >
            {userInfo.affiliatedHospital}
          </Typography>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing.MD,
  },
});
