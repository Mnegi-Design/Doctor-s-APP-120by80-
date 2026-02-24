import React from "react";
import { render, userEvent } from "@testing-library/react-native";

import { TabGroup, TabData } from "./CustomTab";

describe("TabGroup", () => {
  const mockTabs: TabData[] = [
    {
      name: "Tab 1",
      content: "Content 1",
    },
    {
      name: "Tab 2",
      content: "Content 2",
    },
    {
      name: "Tab 3",
      content: <div>Custom Component Content</div>,
      disabled: true,
    },
  ];

  const mockOnChange = jest.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  test("renders correctly with default props", () => {
    const { getByText, getByRole } = render(<TabGroup tabs={mockTabs} />);

    expect(getByText("Tab 1")).toBeTruthy();
    expect(getByText("Tab 2")).toBeTruthy();
    expect(getByText("Tab 3")).toBeTruthy();

    expect(getByText("Content 1")).toBeTruthy();
  });

  test("renders with custom default index", () => {
    const { getByText } = render(<TabGroup tabs={mockTabs} defaultIndex={1} />);

    expect(getByText("Content 2")).toBeTruthy();
  });

  test("handles tab selection correctly", async () => {
    const { getByText, queryByText } = render(
      <TabGroup tabs={mockTabs} onChange={mockOnChange} />
    );

    await userEvent.press(getByText("Tab 2"));
    expect(queryByText("Content 1")).toBeNull();
    expect(getByText("Content 2")).toBeTruthy();

    expect(mockOnChange).toHaveBeenCalledWith(1);
  });

  test("handles disabled tabs correctly", async () => {
    const { getByText } = render(
      <TabGroup tabs={mockTabs} onChange={mockOnChange} />
    );
    await userEvent.press(getByText("Tab 3"));
    expect(getByText("Content 1")).toBeTruthy();
    expect(mockOnChange).not.toHaveBeenCalled();
  });

  test("handles accessibility properties correctly", () => {
    const { getAllByRole } = render(<TabGroup tabs={mockTabs} />);

    const tabs = getAllByRole("tab");
    expect(tabs).toHaveLength(3);

    tabs.forEach((tab, index) => {
      expect(tab.props.accessibilityLabel).toBe(mockTabs[index].name);
    });
  });
});
