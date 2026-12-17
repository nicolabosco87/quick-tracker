import { Box, Text, Title } from "@mantine/core";
import { ReactNode } from "react";

type SectionTitleProps = {
  children: ReactNode;
  subtitle?: string;
};

export const SectionTitle = ({ children, subtitle }: SectionTitleProps) => {
  return (
    <Box mb="lg">
      <Title order={2} size="h3" c="dark.8">
        {children}
      </Title>
      {subtitle ? (
        <Text mt={4} size="sm" c="dimmed">
          {subtitle}
        </Text>
      ) : null}
    </Box>
  );
};
