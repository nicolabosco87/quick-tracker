import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import { Box, LoadingOverlay, MantineProvider } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { HashRouter } from "react-router-dom";
import { AppLocale } from "./components/AppLocale";
import { PaddedContent } from "./components/PaddedContent";
import { Track } from "./features/Track";
import { useStateSync } from "./hooks/useStateSync";
import { Router } from "./Router";
import "./style.css";
import { theme } from "./theme";

type AppProps = {
  isPopup?: boolean;
};

function App({ isPopup }: AppProps) {
  const isLoaded = useStateSync();

  return (
    <MantineProvider theme={theme}>
      <AppLocale>
        <ModalsProvider>
          <Notifications position="top-right" />
          <Box pos="relative" mih="100vh">
            <LoadingOverlay visible={!isLoaded} zIndex={2000} overlayProps={{ backgroundOpacity: 0.7 }} />
            {isLoaded ? (
              <>
                {isPopup ? (
                  <PaddedContent>
                    <Track />
                  </PaddedContent>
                ) : (
                  <HashRouter>
                    <Router />
                  </HashRouter>
                )}
              </>
            ) : null}
          </Box>
        </ModalsProvider>
      </AppLocale>
    </MantineProvider>
  );
}

export default App;
