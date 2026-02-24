import React from "react";
import { render, screen, userEvent } from "../../../../testUtil";
import { Text } from "react-native";
import { Accordion } from "./Accordian";

describe("Accordion", () => {
  test("renders the title", () => {
    render(
      <Accordion title="Test Title" initExpanded={false}>
        <Text>Test Child</Text>
      </Accordion>
    );
    const accordian = screen.getByText("Test Title");
    expect(accordian).toBeOnTheScreen();
    // child should not be rendered
    expect(screen.queryByText("Test Child")).not.toBeOnTheScreen();
  });

  test("renders the children when expanded", () => {
    render(
      <Accordion title="Test Title" initExpanded={true}>
        <Text>Test Child</Text>
      </Accordion>
    );
    const accordian = screen.queryByText("Test Child");
    expect(accordian).toBeOnTheScreen();
  });

  test("does not render the children when collapsed", () => {
    render(
      <Accordion title="Test Title" initExpanded={false}>
        <Text>Test Child</Text>
      </Accordion>
    );
    const accordian = screen.queryByText("Test Child");
    expect(accordian).not.toBeOnTheScreen();
  });

  test("expands and collapses when pressed", async () => {
    jest.useFakeTimers();
    render(
      <Accordion title="Test Title" initExpanded={true}>
        <Text>Test Child</Text>
      </Accordion>
    );
    const user = userEvent.setup();
    const accordianTitle = screen.getByRole("button");
    const accordianChild = screen.queryByText("Test Child");

    // Verify that the child element is initially present before it's collapsed
    expect(accordianChild).toBeOnTheScreen();
    expect(accordianTitle).toBeOnTheScreen();

    await user.press(accordianTitle);
    jest.advanceTimersByTime(300);
    expect(accordianChild).not.toBeOnTheScreen();
    jest.useRealTimers();
  });
});
