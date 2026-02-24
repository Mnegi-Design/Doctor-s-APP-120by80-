import React, { ComponentProps } from "react";
import { render, screen, userEvent } from "../../../../testUtil";
import { InputField } from "./InputField";

describe("InputField Component", () => {
  const defaultProps = {
    labelText: "Username",
    variant: "medium" as const,
    placeholder: "Enter your username",
    defaultValue: "",
    onChangeText: () => {},
    id: "username",
  } satisfies ComponentProps<typeof InputField>;

  it("renders correctly with default props", () => {
    render(<InputField {...defaultProps} />);
    expect(
      screen.getByLabelText(`${defaultProps.labelText}`)
    ).toBeOnTheScreen();
    expect(
      screen.getByPlaceholderText(defaultProps.placeholder)
    ).toBeOnTheScreen();
  });

  it("calls onChangeText when text is entered", async () => {
    const textChangeMock = jest.fn();
    render(<InputField {...defaultProps} onChangeText={textChangeMock} />);
    const input = screen.getByLabelText(defaultProps.labelText);
    const user = userEvent.setup();
    expect(input).toBeOnTheScreen();
    await user.type(input, "N");
    expect(textChangeMock).toHaveBeenCalledTimes(1);
    expect(textChangeMock).toHaveBeenCalledWith("N");
    await user.type(input, "ew Value");
    expect(textChangeMock).toHaveBeenCalledTimes("New Value".length);
    expect(textChangeMock).toHaveBeenLastCalledWith("New Value");
  });

  it("accessibility label is added if provided as prop", () => {
    const propsWithLeftIcon = {
      ...defaultProps,
      leftIcon: "account",
      accessibilityLabel: "allergy name",
    } satisfies ComponentProps<typeof InputField>;
    render(<InputField {...propsWithLeftIcon} />);
    // TODO: Show how using toBeDefined can lead to incorrect test results
    // expect(
    //   screen.queryByLabelText(`${defaultProps.id}-left-icon`)
    // ).toBeDefined();
    expect(screen.queryByLabelText(`allergy name`)).toBeOnTheScreen();
  });

  it("displays password toggle icon for secure text entry", () => {
    render(<InputField {...defaultProps} isSecureTextEntry={true} />);
    expect(
      screen.queryByLabelText("password visbility toggle")
    ).toBeOnTheScreen();
  });

  it("displays error message when provided", () => {
    render(<InputField {...defaultProps} errorMessage="Test Error" />);
    expect(screen.getByText("Test Error")).toBeTruthy();
  });
});
