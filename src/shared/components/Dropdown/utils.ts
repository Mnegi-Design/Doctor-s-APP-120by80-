/**
 * This file contains utility function to make it easier to work with multiple
 * dropdowns in a single form or for handling interim state changes based on
 * interactions with the dropdown.
 *
 * These functions are useful when integrating the StyledDropdown in a form
 * which has multiple dropdowns.
 */

/**
 * Given a dropdowns open state object and a key, this function will return a
 * new state object with the given key set to the new state. While all other
 * keys of the object will be set to false.
 *
 * @param dropdownsState - The current state of the dropdowns.
 * @param key - The key of the dropdown to update.
 * @param newState - The new state of the dropdown.
 * @returns A new state object with the given key set to the new state.
 */
function dropdownsOpenStateCreator<T extends Record<string, boolean>>(
  dropdownsState: T,
  key: keyof T,
  newState: boolean
) {
  const updatedState = Object.keys(dropdownsState).reduce(
    (acc, k) => ({ ...acc, [k]: k === key ? newState : false }),
    {} as T
  );
  return updatedState;
}

/**
 * Given a dropdowns open state object, a key of the object and the setter
 * for the open states object, this function will return a function that will
 * mimic the behavior of the setter function returned by the useState hook,
 * but will also update the open states object to ensure no other states are
 * open.
 *
 * This function is useful when integrating the StyledDropdown in a form which
 * has multiple dropdowns.
 */
function dropdownsStateSetterFor<T extends Record<string, boolean>>(
  dropdownsState: T,
  key: keyof T,
  setDropdownsState: React.Dispatch<React.SetStateAction<T>>
): React.Dispatch<React.SetStateAction<boolean>> {
  return (val: boolean | ((prevState: boolean) => boolean)) => {
    if (typeof val === "function") {
      const newState = val(dropdownsState[key]);
      setDropdownsState(
        dropdownsOpenStateCreator(dropdownsState, key, newState)
      );
    } else {
      setDropdownsState(dropdownsOpenStateCreator(dropdownsState, key, val));
    }
  };
}

/**
 * This is a utility function which returns a function that can be used to
 * generate setters for specific keys of a dropdowns state object.
 *
 * @param dropdownsState - The dropdowns state object containing the open
 * states of all dropdowns in the form as an object where the key is the
 * name of the dropdown and the value is the open state of the dropdown.
 * @param setter - The corresponding setter for the dropdowns state object.
 * @returns A function that can be used to generate setters for specific keys
 * of the dropdowns state object.
 *
 * @component
 * @example
 * ```jsx
 * import React from "react";
 * import { View } from "react-native";
 * import { StyledDropdown, setterGenerator } from "shared/components"
 *
 * export default function MultiDropdownExample() {
 *
 * const [dropdownsState, setDropdownsState] = React.useState({
 *   dropdown1: false,
 *   dropdown2: false,
 *   dropdown3: false,
 * });
 *
 * const setterFor = setterGenerator(dropdownsState, setDropdownsState);
 *
 * return (<View style={{ gap: 8 }}>
 *  <StyledDropdown
 *    open={dropdownsState.dropdown1}
 *    setOpen={setterFor("dropdown1")}
 *  />
 *  <StyledDropdown
 *    open={dropdownsState.dropdown2}
 *    setOpen={setterFor("dropdown2")}
 *  />
 *  <StyledDropdown
 *    open={dropdownsState.dropdown3}
 *    setOpen={setterFor("dropdown3")}
 *  />
 * </View>
 * )
 * ```
 *
 */
export function setterGenerator<T extends Record<string, boolean>>(
  dropdownsState: T,
  setter: React.Dispatch<React.SetStateAction<T>>
) {
  return (key: keyof T) => dropdownsStateSetterFor(dropdownsState, key, setter);
}
