import React from "react";
import { View, type TextStyle } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import { Typography } from "../Typography";
import { dropdownStyles } from "shared/styles";

export { setterGenerator } from "./utils";

/*

Modes display selected items.

DEFAULT
SIMPLE
BADGE

*/

interface DropdownProps {
  label?: string;
  searchPlaceholder?: string;
  items: { label: string; value: string }[];
  placeholder: string;
  variant: "small" | "medium" | "large";
  mode?: "BADGE" | "DEFAULT" | "SIMPLE";
  searchable?: boolean;
  defaultValue?: string[] | string;
  isMultiSelect?: boolean;
  onValueChange?: (value: string) => void;
}

// TODO: Remove this dead code in next PR to avoid confusion in the future
// and allow finalization of the StyledDropdown component in this PR

// export const Dropdown: React.FC<DropdownProps> = ({
//   searchPlaceholder,
//   items: initialItems,
//   placeholder,
//   mode = "SIMPLE",
//   searchable = false,
//   defaultValue = [],
//   isMultiSelect = false,
//   label,
//   onValueChange,
// }) => {
//   const [openDropDown, setOpenDropDown] = useState(false);
//   const [value, setValue] = useState<any>(defaultValue);
//   const [items, setItems] =
//     useState<{ label: string; value: string }[]>(initialItems);
//   const [searchText, setSearchText] = useState("");
//   const [containerWidth, setContainerWidth] = useState(0);

//   const filterItems = useCallback(
//     (searchValue: string) => {
//       if (searchValue.trim() !== "") {
//         const filteredItems = initialItems.filter((item) =>
//           item.label.toLowerCase().includes(searchValue.toLowerCase())
//         );
//         setItems(filteredItems);
//       } else {
//         setItems(initialItems);
//       }
//     },
//     [initialItems]
//   );

//   useEffect(() => {
//     if (searchable) {
//       filterItems(searchText);
//     }
//   }, [searchText, filterItems, searchable]);

//   const getCustomLabel = () => {
//     if (
//       !isMultiSelect ||
//       !Array.isArray(value) ||
//       value.length === 0 ||
//       mode === "BADGE"
//     ) {
//       return placeholder;
//     }

//     const selectedLabels = items
//       .filter((item) => value.includes(item.value))
//       .map((item) => item.label);
//     const avgCharWidth = 8;
//     const reservedSpace = 40;
//     const availableWidth = containerWidth - reservedSpace;
//     const maxChars = Math.floor(availableWidth / avgCharWidth);

//     let displayLabels: string[] = [];
//     let currentLength = 0;
//     let remainingCount = 0;

//     for (let i = 0; i < selectedLabels.length; i++) {
//       const label = selectedLabels[i];
//       const labelLength = label.length + (i > 0 ? 2 : 0);

//       if (currentLength + labelLength <= maxChars) {
//         displayLabels.push(label);
//         currentLength += labelLength;
//       } else {
//         remainingCount = selectedLabels.length - i;
//         break;
//       }
//     }

//     if (remainingCount > 0) {
//       return `${displayLabels.join(", ")} +${remainingCount} more`;
//     }

//     return displayLabels.join(", ");
//   };

//   const onLayout = (event: LayoutChangeEvent) => {
//     setContainerWidth(event.nativeEvent.layout.width);
//   };

//   const onValueChangeHandler = (newValue: any) => {
//     setValue(newValue);
//     if (onValueChange) {
//       onValueChange(newValue);
//     }
//   };

//   return (
//     <View style={styles.container} onLayout={onLayout}>
//       {label && (
//         <Typography variant="L_LG" fontWeight="SEMIBOLD">
//           {label}
//         </Typography>
//       )}
//       <DropDownPicker
//         open={openDropDown}
//         value={value}
//         items={items}
//         setOpen={setOpenDropDown}
//         setValue={onValueChangeHandler}
//         placeholder={placeholder}
//         multiple={isMultiSelect}
//         searchPlaceholder={searchPlaceholder}
//         onChangeSearchText={setSearchText}
//         searchable={searchable}
//         mode={mode}
//         style={styles.dropdown}
//         dropDownContainerStyle={styles.dropdownContainer}
//         searchContainerStyle={styles.searchContainer}
//         translation={{
//           SELECTED_ITEMS_COUNT_TEXT: getCustomLabel(),
//         }}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     gap: 8,
//     zIndex: 10000,
//     marginTop: 1,
//   },
//   dropdown: {
//     zIndex: 10000,
//     borderWidth: 1,
//     borderColor: colors.text.ICON,
//     borderRadius: borderRadius.XSM,
//     minHeight: 56,
//   },
//   dropdownContainer: {
//     borderWidth: 1.25,
//     borderColor: colors.border.DEFAULT,
//     borderBottomLeftRadius: 4,
//     borderBottomRightRadius: 4,
//   },
//   searchContainer: {
//     borderColor: colors.border.DEFAULT,
//     borderWidth: 0.5,
//     borderRadius: 4,
//     paddingHorizontal: 10,
//   },
// });

type DropDownProps = React.ComponentProps<typeof DropDownPicker> & {
  containerHeight?: number;
  labelText?: string;
};

export function StyledDropdown({
  containerHeight = 56,
  labelText,
  props,
  testID,
  ...prs
}: DropDownProps) {
  return (
    <View style={{ gap: spacing.XXSM }}>
      {labelText && (
        <Typography
          variant="P_MD"
          fontWeight="SEMIBOLD"
          color={colors.text.LABEL}
        >
          {labelText}
        </Typography>
      )}
      <DropDownPicker
        testID={testID}
        props={{ activeOpacity: 1, ...(props && { ...props }) }}
        containerStyle={{
          maxHeight: containerHeight,
          // This overrides the default zIndex of the library which causes
          // the container (including borders of the dropdown) to have an
          // arbitrarily large zIndex
          zIndex: 1,
        }}
        dropDownContainerStyle={dropdownStyles.dropdownContainer}
        searchTextInputProps={{
          style: dropdownStyles.searchTextInput,
          autoFocus: true,
        }}
        searchContainerStyle={dropdownStyles.searchContainer}
        placeholderStyle={dropdownStyles.placeholderStyle}
        textStyle={dropdownStyles.textStyle}
        {...(prs.searchable
          ? {
              ArrowUpIconComponent: (style) => (
                <MaterialIcons
                  name="unfold-less"
                  size={24}
                  color={colors.text.ICON}
                  accessibilityLabel={
                    labelText ? `Close ${labelText}` : "Close"
                  }
                  {...(style as unknown as TextStyle)}
                />
              ),
              ArrowDownIconComponent: (style) => (
                <MaterialIcons
                  name="unfold-more"
                  size={24}
                  color={colors.text.ICON}
                  accessibilityLabel={labelText ? `Open ${labelText}` : "Open"}
                  {...(style as unknown as TextStyle)}
                />
              ),
            }
          : {})}
        closeAfterSelecting={true}
        {...prs}
      />
    </View>
  );
}
