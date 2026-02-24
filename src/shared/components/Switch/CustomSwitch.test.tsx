import React from "react";
import { fireEvent, render, userEvent } from "@testing-library/react-native";
import { StyledSwitch } from "./CustomSwitch";

describe("StyledSwitch Component", () => {
  test("renders the switch in the 'off' state", () => {
    const toggleMock = jest.fn();
    const { getByRole } = render(
      <StyledSwitch defaultValue={false} onToggle={toggleMock} />
    );

    const switchElement = getByRole("switch");
    expect(switchElement).toBeTruthy();
    expect(toggleMock).not.toHaveBeenCalled();
  });

  test("renders the switch in the 'on' state", () => {
    const toggleMock = jest.fn();
    const { getByRole } = render(
      <StyledSwitch defaultValue={true} onToggle={toggleMock} />
    );

    const switchElement = getByRole("switch");
    expect(switchElement).toBeTruthy();
    expect(toggleMock).not.toHaveBeenCalled();
  });

  test("toggles the switch when pressed", async () => {
    const onToggleMock = jest.fn();
    const { getByRole } = render(
      <StyledSwitch defaultValue={false} onToggle={onToggleMock} />
    );

    const switchElement = getByRole("switch");
    fireEvent(switchElement, "valueChange");

    expect(onToggleMock).toHaveBeenCalledTimes(1);
    expect(onToggleMock).toHaveBeenCalledWith(true);
  });

  test("does not toggle the switch when disabled", async () => {
    const toggleMock = jest.fn();
    const { getByRole } = render(
      <StyledSwitch defaultValue={false} onToggle={toggleMock} disabled />
    );

    const switchElement = getByRole("switch");

    await userEvent.press(switchElement);

    expect(toggleMock).not.toHaveBeenCalled();
  });

  test("sets the correct accessibility label", () => {
    const { getByRole } = render(
      <StyledSwitch
        defaultValue={true}
        onToggle={() => {}}
        accessibilityLabel="My custom switch"
      />
    );

    const switchElement = getByRole("switch");

    expect(switchElement.props.accessibilityLabel).toBe("My custom switch");
  });
});
