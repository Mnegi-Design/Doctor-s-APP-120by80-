import React from "react";

import { render, userEvent, screen } from "../../../../testUtil";
import { Avatar } from "./Avatar";

const AVATAR_SIZES = {
  SM: { avatar: 36, icon: 8 },
  MD: { avatar: 64, icon: 16 },
  LG: { avatar: 96, icon: 24 },
  XLG: { avatar: 128, icon: 36 },
} as const;

describe("Avatar Component", () => {
  const testImage = { uri: "https://example.com/image.jpg" };

  test("renders correctly with default props", () => {
    render(
      <Avatar source={testImage} size="SM" accessibilityLabel="test label" />
    );
    const image = screen.getByLabelText("avatar image");
    expect(image).toBeOnTheScreen();
    expect(screen.getByLabelText("test label")).toBeOnTheScreen();
  });

  test.each(Object.entries(AVATAR_SIZES))(
    "renders correct size for %s variant",
    (variant, sizes) => {
      render(
        <Avatar
          source={testImage}
          size={variant as keyof typeof AVATAR_SIZES}
          accessibilityLabel="avatar container"
        />
      );

      const avatarContainer = screen.getByLabelText("avatar container");
      const styles = avatarContainer.props.style;
      const sizeStyle = styles.find(
        (style: any) =>
          style &&
          typeof style === "object" &&
          "width" in style &&
          "height" in style
      );

      expect(sizeStyle).toBeDefined();
      expect(sizeStyle).toEqual(
        expect.objectContaining({
          width: sizes.avatar,
          height: sizes.avatar,
        })
      );
    }
  );
  test("renders top right icon when provided", () => {
    render(
      <Avatar
        source={testImage}
        size="MD"
        topIcon="check"
        topIconAriaLabel="right check"
      />
    );
    const icon = screen.getByLabelText("right check");
    expect(icon).toBeOnTheScreen();
    expect(icon.props.name).toBe("check");
  });

  test("renders bottom right icon when provided", () => {
    render(<Avatar source={testImage} size="MD" onlineIndicator isOnline />);
    const icon = screen.getByLabelText("is online");
    expect(icon).toBeOnTheScreen();
  });

  test("calls onTopRightIconPress when top right icon is pressed", async () => {
    const onPress = jest.fn();
    render(
      <Avatar source={testImage} size="MD" topIcon="check" onPress={onPress} />
    );
    const icon = screen.getByLabelText("avatar image");
    await userEvent.press(icon);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
