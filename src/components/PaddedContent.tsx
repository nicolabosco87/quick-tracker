import { Box } from "@mantine/core";
import { ReactNode } from "react";

type TContentProps = {
  children: ReactNode;
};

export const PaddedContent = ({ children }: TContentProps) => {
  return (
    <Box p="md" mih="100vh" bg="white">
      {children}
    </Box>
  );
};
