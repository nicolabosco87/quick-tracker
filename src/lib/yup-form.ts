import type { ReactNode } from "react";
import { ValidationError, type Schema } from "yup";

/**
 * Turns a Yup schema into the error map `@mantine/form` expects.
 * Nested paths such as `ranges[0].start` are preserved.
 */
export const yupFormValidator = <Values,>(schema: Schema<Values>) => {
  return (values: Values): Record<string, ReactNode> => {
    try {
      schema.validateSync(values, { abortEarly: false });
      return {};
    } catch (error) {
      if (!(error instanceof ValidationError)) {
        throw error;
      }

      const results: Record<string, ReactNode> = {};
      const issues = error.inner.length > 0 ? error.inner : [error];

      issues.forEach((issue) => {
        if (issue.path && results[issue.path] == null) {
          results[issue.path] = issue.message;
        }
      });

      return results;
    }
  };
};
