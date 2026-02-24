# InputField Component

## Overview

The InputField component is a customizable text input field for React Native applications. It supports various input types, including password fields, and provides visual feedback based on input state and validation.

## Props

| Prop              | Type                           | Default   | Description                                                                         |
| ----------------- | ------------------------------ | --------- | ----------------------------------------------------------------------------------- |
| label             | string                         | Required  | The label text for the input field                                                  |
| value             | string                         | Required  | The current value of the input field                                                |
| variant           | "small" \| "medium" \| "large" | Required  | Determines the size and styling of the input field                                  |
| onChangeText      | (text: string) => void         | Required  | Callback function called when the text input changes                                |
| placeholder       | string                         | ""        | Placeholder text for the input field                                                |
| style             | StyleProp<ViewStyle>           | undefined | Additional styles to apply to the container                                         |
| leftIcon          | string                         | undefined | Name of the MaterialCommunityIcons icon to display on the left side of the input    |
| rightIcon         | string                         | undefined | Name of the MaterialCommunityIcons icon to display on the right side of the input   |
| isSecureTextEntry | boolean                        | false     | If true, the input will be treated as a password field                              |
| errorMessage      | string                         | undefined | Error message to display below the input field                                      |
| id                | string                         | Required  | Unique identifier for the input field, used for accessibility and testing purposes. |
| ...restProps      | TextInputProps                 | undefined | Additional props inherited from React Native's TextInput component.                 |

## Usage

```jsx
import InputField from "./InputField";

const MyComponent = () => {
  const [value, setValue] = useState("");

  return (
    <InputField
      label="Username"
      id="username-input"
      value={value}
      onChangeText={setValue}
      placeholder="Enter your username"
      variant="medium"
      leftIcon="account"
      errorMessage={
        value.length < 3 ? "Username must be at least 3 characters" : undefined
      }
    />
  );
};
```
