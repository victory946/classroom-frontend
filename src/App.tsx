import {  Refine } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import Dashboard from "./pages/dashboard";

import routerProvider, {
  DocumentTitleHandler,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";
import { BrowserRouter, Outlet, Route, Routes } from "react-router";
import "./App.css";
import { Toaster } from "./components/refine-ui/notification/toaster";
import { useNotificationProvider } from "./components/refine-ui/notification/use-notification-provider";
import { ThemeProvider } from "./components/refine-ui/theme/theme-provider";
import { BookOpen, GraduationCap, Home } from "lucide-react";
import { Layout } from "./components/refine-ui/layout/layout";
import SubjectsList from "./pages/subjects/list";
import Subjectscreate from "./pages/subjects/create";
import ClassesList from "./pages/classes/list";
import Classescreate from "./pages/classes/create";
import { dataProvider } from "./providers/data";
import ClassesShow from "./pages/classes/show";

function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ThemeProvider>
          <DevtoolsProvider>
            <Refine
              dataProvider={dataProvider}
              notificationProvider={useNotificationProvider()}
              routerProvider={routerProvider}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
                projectId: "ic1Bsm-33ETaD-ZuQbHi",
              }}
              resources={[{
                name: "dashboard",
                list: "/",
                meta: { label: "Dashboard", icon: <Home /> },

              },
              {
                name:"subjects",
                list:"/subjects",
                create:"/subjects/create",
                show: "/subjects/show/:id",
                meta:{label:"Subjects", icon:<BookOpen />}
              },
              {
                name:"classes",
                list:"/classes",
                create:"/classes/create",
                show: "/classes/show/:id",
                meta:{label:"Classes", icon:<GraduationCap />}
              }
            ]}
            >
              <Routes>
                <Route element={
                  <Layout>
                    <Outlet />
                  </Layout> 
                }
                >
<Route path="/" element={<Dashboard/>} />

<Route path="subjects">
<Route index element={<SubjectsList />} />
<Route path="create" element={<Subjectscreate />} />
</Route>

<Route path="classes">
<Route index element={<ClassesList />} />
<Route path="create" element={<Classescreate />} />
<Route path="show/:id" element={<ClassesShow />} />
</Route>

                </Route>
              </Routes>
              <Toaster />
              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
            </Refine>
            <DevtoolsPanel />
          </DevtoolsProvider>
        </ThemeProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
