# Doctor Application

**NOTE**: The package.json has certain overrides which were added due
the error message ![seen here](./image.png) when executing npx -y expo-doctor.
These overrides will have to be reviewed periodically to avoid having to manage
them manually.

## Project Directory Structure Note

This project adopts a **workflow-based directory structure** to enhance
organization, maintainability, and scalability. By structuring the codebase
around user journeys or epics, we ensure that related components, screens,
hooks, and utilities are grouped together, reflecting how users interact
with the application.
For details about this structure please
[review structure-notes](./structure-note.md)

1. Renaming of a module should only ever happen inside the index file exporting
   from the module. Or in the file where the import is being used directly.
2. No default exports should be done in any module.
3. Imports should not be done from lany file other than the index file of the
   module. Here module is defined as the second level folder inside the src
   directory. For example, src/workflows/Onboarding is a module and import
   should only ever be done from src/workflows/Onboarding/index.ts. This is to
   ensure that the module can be easily replaced with another module without
   having to change the import statements in the rest of the codebase.
4. As an extension of 3, all directories created deeper than the 1st level
   under src should have an index file that exports all the modules inside the
   directory.
5. All modules should be exported from the index file of the parent module. For
   example, src/workflows/index.ts should export all the modules inside the
   workflows directory.
6. Since shared directory contains code used across the directory, it should
   be under tigher scrutiny and greater emphasis must be placed on code changes
   in this directory.
7. Minimize importing 3rd party libraries in the screens folder or index files
   in the workflows directory.

## Notes:
