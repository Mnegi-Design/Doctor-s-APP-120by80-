# Details about the directory structure

**NOTE**: This is just an overview representation and doesn't represent the
contents in the actual project.

```
src
├── assets
│   ├── fonts
│   └── images
├── components
│   └── index.ts
├── data
│   └── index.ts
├── design-constants
│   ├── colors.ts
│   ├── index.ts
│   └── spacing.ts
├── i18n
│   ├── usLocalization.tsx
│   ├── locales
│   │   ├── en
│   │   │   └── dashboard.json
│   │   └── hi
│   │       └── dashboard.json
│   └── index.ts
├── navigations
│   └── index.ts
├── shared
│   ├── components
│   │   ├── Switch
│   │   │   └── index.tsx
│   │   ├── Typography
│   │   │   └── index.tsx
│   │   └── index.ts
│   └── hooks
│       ├── index.ts
└── workflows
    ├── Consulting
    │   ├── components
    │   ├── hooks
    │   ├── index.ts
    │   └── screens
    ├── Onboarding
    │   ├── components
    │   │   └── index.ts
    │   ├── hooks
    │   ├── index.ts
    │   └── screens
    └── Settings
        ├── components
        │   └── index.ts
        ├── hooks
        ├── index.ts
        └── screens

```

## Rationale

### Alignment with User Journeys

Organizing code by workflows aligns the codebase with the application's user
experiences. Each workflow represents a significant user journey or epic,
encapsulating all the relevant code in one place.

### Enhanced Cohesion and Encapsulation

By grouping related files together, we enhance the modularity of the codebase.
This encapsulation prevents unintended dependencies and makes it easier to
manage and maintain the code.

### Scalability and Maintainability

As the application grows, adding new features or modifying existing ones
becomes more manageable. Developers can quickly locate and work on specific
workflows without navigating through unrelated code.

### Improved Collaboration

Using terms like workflows or epics, common in Agile methodologies, improves
communication between developers, product managers, and other stakeholders.
It provides a shared language for discussing parts of the application.

## Directory Details

### `workflows/`

Contains directories for each significant user journey or epic. Each workflow
includes all the components, screens, hooks, and utilities specific to that
user journey.

#### Components (`components/`)

UI components specific to the workflow. These are building blocks used in
screens within the same workflow.

#### Hooks (`hooks/`)

Custom React hooks that are exclusive to the workflow. They encapsulate logic
that's relevant only within this context.

#### Screens (`screens/`)

Screen components that represent different views or pages in the workflow.
Each screen corresponds to a step in the user journey.

#### Utilities (`utils/`)

Utility functions and helpers that are specific to the workflow.

### `shared/`

Contains reusable code that is shared across multiple workflows.

- **Components (`components/`):**

  - **Common Components:** Components commonly used but not tied to a specific
    workflow.
  - **SVG Components (`Svg/`):** SVG assets and components used throughout the
    app.

- **Hooks (`hooks/`):**

  Reusable hooks that are used across different workflows, such as
  `useLocalization`, `useAuth`, `useCameraMic` etc.

- **Utilities (`utils/`):**

  Utility functions and helpers that are shared across the app.

### Other Directories

- **`assets/`:** Static assets like images, fonts, etc.
- **`constants/`:** Application-wide constants such as colors, fonts, etc.
- **`navigations/`:** Navigation configurations.
- **`i18n/`:** Internationalization resources.
- **`data/`:** Static data or mock data used in the application.

## Guidelines for Creating New Workflows

### When to Create a New Workflow

- **Significant User Journey or Epic:** If a new feature represents a
  substantial user journey that impacts the user's interaction with the app,
  it should be encapsulated within its own workflow.

- **Encapsulation of Related Functionality:** When multiple components, screens,
  hooks, and utilities are closely related and serve a specific purpose within
  the app.

### Criteria

- **User-Focused:** The workflow should represent a logical flow from the user's
  perspective.

- **Self-Contained:** It should encapsulate all necessary code related to that
  journey.

- **Significant Impact:** Minor features or changes should not result in new
  workflows; instead, they should be integrated into existing workflows or the
  `shared` directory if they are reusable.

### Avoiding Directory Proliferation

To prevent the proliferation of unnecessary directories:

- **Assess the Scope:** Evaluate whether the new functionality is extensive
  enough to warrant a new workflow.

- **Integrate When Appropriate:** If the functionality is minor or closely
  related to an existing workflow, consider adding it there.

- **Consult the Team:** When in doubt, discuss with the team to determine the
  best placement.

## Best Practices

### Consistency

- **Naming Conventions:** Use clear and descriptive names for workflows and
  their internal directories.

- **Structure:** Ensure each workflow follows a consistent internal structure.

### Reusability

Place any components, hooks, or utilities that are used across multiple
workflows in the `shared` directory.

### Documentation

- **Internal README:** Each workflow directory can contain its own `README.md`
  explaining specific details or instructions.

- **Comments:** Use comments in the code to explain complex logic or important
  notes.

### Collaboration

- **Team Communication:** Regularly discuss the directory structure in team
  meetings.

- **Feedback Loop:** Encourage team members to provide feedback or suggest
  improvements to the structure.

## Examples

### Adding a New Workflow

Suppose we're introducing a new feature called **"Appointment Scheduling"**,
which allows users to schedule, view, and manage appointments.

1. **Create the Workflow Directory**

2. **Develop Within This Structure**

- **Components:** UI components specific to appointment scheduling.
- **Hooks:** Any custom hooks used exclusively by this workflow.
- **Screens:** Screens that represent different views in the appointment
  scheduling process.
- **Utilities:** Utility functions that are specific to appointment scheduling.

### Deciding Against a New Workflow

If you're adding a minor feature like a new button or a small form that
enhances an existing workflow:

- **Integrate with Existing Workflow:** Add the new component or screen to the
  relevant existing workflow directory.

- **Shared Components:** If the new component could be reused elsewhere, place
  it in the `shared/components` directory.

## Conclusion

This workflow-based directory structure is designed to reflect the application's
user journeys, making the codebase intuitive and maintainable. By following
these guidelines, we can ensure that our project remains organized as it scales,
facilitating collaboration and efficient development.

---
