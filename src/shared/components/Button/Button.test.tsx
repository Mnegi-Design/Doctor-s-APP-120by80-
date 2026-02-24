import React from "react";
import { render, userEvent, screen } from "../../../../testUtil";
import { Button } from "./Button";

describe("Button Component", () => {
  test("renders button with label only (without icons)", () => {
    render(<Button label="Click Me" variant="filled" size="medium" />);
    expect(screen.getByText("Click Me")).toBeOnTheScreen();
  });

  test("renders with left icon and accessible label", () => {
    render(
      <Button
        label="Submit"
        leftIcon="check"
        variant="filled"
        size="medium"
        accessibilityLabel="check icon"
      />
    );

    expect(screen.getByText("Submit")).toBeOnTheScreen();
    expect(screen.getByLabelText("check icon")).toBeOnTheScreen();
  });

  test("triggers onPress when clicked", async () => {
    const pressMock = jest.fn();
    render(
      <Button
        label="Click Me"
        variant="filled"
        size="medium"
        onPress={pressMock}
      />
    );

    const button = screen.getByText("Click Me");
    await userEvent.press(button);
    expect(pressMock).toHaveBeenCalledTimes(1);
  });

  test("does not trigger onPress when disabled", async () => {
    const pressMock = jest.fn();
    render(
      <Button
        label="Click Me"
        variant="filled"
        size="medium"
        disabled
        onPress={pressMock}
      />
    );

    const button = screen.getByText("Click Me");
    await userEvent.press(button);

    expect(pressMock).toHaveBeenCalledTimes(0);
  });

  test("renders correctly with text variant", () => {
    render(<Button label="Text Button" variant="text" size="medium" />);

    expect(screen.getByText("Text Button")).toBeTruthy();
  });
});
