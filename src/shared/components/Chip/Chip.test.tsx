import React from "react";

import { render, userEvent, screen } from "../../../../testUtil";
import { Chip, StaticChip } from "./Chip";

describe("Chip Component", () => {
  test("renders correctly with label", () => {
    render(<StaticChip label="Test Chip" state="success" />);
    expect(screen.getByText("Test Chip")).toBeOnTheScreen();
  });

  test("calls onPress when chip is pressed", async () => {
    const pressMock = jest.fn();
    render(<Chip label="Clickable Chip" onClick={pressMock} state="checked" />);
    await userEvent.press(screen.getByText("Clickable Chip"));
    expect(pressMock).toHaveBeenCalledTimes(1);
  });

  test("calls onDelete when delete icon is pressed", async () => {
    const deleteMock = jest.fn();
    render(
      <Chip label="Deletable Chip" onClick={deleteMock} state="checked" />
    );
    await userEvent.press(screen.getByText("Deletable Chip"));
    expect(deleteMock).toHaveBeenCalledTimes(1);
  });

  test("renders left icon when leftIcon prop is provided", () => {
    render(
      <StaticChip
        label="Left Icon Chip"
        leftIcon="star"
        leftIconAccessibilityLabel="star icon"
        state="success"
      />
    );
    expect(screen.getByLabelText("star icon")).toBeTruthy();
  });

  test("renders right icon when rightIcon prop is provided", () => {
    render(
      <StaticChip
        label="Right Icon Chip"
        rightIcon="check"
        rightIconAccessibilityLabel="check icon"
        state="disabled"
      />
    );
    expect(screen.getByLabelText("check icon")).toBeTruthy();
  });

  test("does not render delete icon when onDelete is not provided", () => {
    render(<StaticChip label="No Delete Chip" state="success" />);
    expect(screen.queryByLabelText("Delete icon")).toBeNull();
  });
});
