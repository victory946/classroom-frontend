import { Authenticated, Refine } from "@refinedev/core";
import { DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import routerProvider, {
  DocumentTitleHandler,
  NavigateToResource,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";
import { BrowserRouter, Outlet, Route, Routes } from "react-router";
import "./App.css";
import { Toaster } from "./components/refine-ui/notification/toaster";
import { useNotificationProvider } from "./components/refine-ui/notification/use-notification-provider";
import { ThemeProvider } from "./components/refine-ui/theme/theme-provider";
import {
  BookOpen,
  Building2,
  ClipboardCheck,
  GraduationCap,
  Home,
  Users,
} from "lucide-react";
import SubjectsList from "./pages/subjects/list";
import { Layout } from "./components/refine-ui/layout/layout";
import SubjectsCreate from "./pages/subjects/create";
import SubjectsShow from "./pages/subjects/show";
import Dashboard from "./pages/dashboard";

import { dataProvider } from "./providers/data";
import ClassesList from "./pages/classes/list";
import ClassesCreate from "./pages/classes/create";
import ClassesShow from "./pages/classes/show";
import { authProvider } from "./providers/auth";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import DepartmentsList from "./pages/departments/list";
import DepartmentsCreate from "./pages/departments/create";
import DepartmentShow from "./pages/departments/show";
import FacultyList from "./pages/faculty/list";
import FacultyShow from "./pages/faculty/show";
import EnrollmentsCreate from "./pages/enrollments/create";
import EnrollmentsJoin from "./pages/enrollments/join";
import EnrollmentConfirm from "./pages/enrollments/confirm";
import { RoleGate } from "./components/refine-ui/role-gate";
import { UserRole } from "./types";
import MyClasses from "./pages/enrollments/mine";

function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ThemeProvider>
          <DevtoolsProvider>
            <Refine
              dataProvider={dataProvider}
              authProvider={authProvider}
              notificationProvider={useNotificationProvider()}
              routerProvider={routerProvider}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
              projectId: "kkWuv7-GgBIfw-P8CGy0",
              }}
              resources={[
                {
                  name: "dashboard",
                  list: "/",
                  meta: {
                    label: "Home",
                    icon: <Home />,
                  },
                },
                {
                  name: "subjects",
                  list: "/subjects",
                  create: "/subjects/create",
                  show: "/subjects/show/:id",
                  meta: {
                    label: "Subjects",
                    icon: <BookOpen />,
                    roles: [UserRole.ADMIN, UserRole.TEACHER],
                  },
                },
                {
                  name: "departments",
                  list: "/departments",
                  show: "/departments/show/:id",
                  create: "/departments/create",
                  meta: {
                    label: "Departments",
                    icon: <Building2 />,
                    roles: [UserRole.ADMIN, UserRole.TEACHER],
                  },
                },
                {
                  name: "users",
                  list: "/faculty",
                  show: "/faculty/show/:id",
                  meta: {
                    label: "Users",
                    icon: <Users />,
                    roles: [UserRole.ADMIN],
                  },
                },
                {
                  name: "enrollments",
                  list: "/enrollments/join",
                  create: "/enrollments/create",
                  meta: {
                    label: "Join a Class",
                    icon: <ClipboardCheck />,
                    roles: [UserRole.STUDENT],
                  },
                },
                {
                  name: "my-classes",
                  list: "/enrollments/mine",
                  meta: {
                    label: "My Classes",
                    icon: <GraduationCap />,
                    roles: [UserRole.STUDENT],
                  },
                },
                {
                  name: "classes",
                  list: "/classes",
                  create: "/classes/create",
                  show: "/classes/show/:id",
                  meta: {
                    label: "Classes",
                    icon: <GraduationCap />,
                    roles: [
                      UserRole.ADMIN,
                      UserRole.TEACHER,
                      UserRole.STUDENT,
                    ],
                  },
                },
              ]}
            >
              <Routes>
                <Route
                  element={
                    <Authenticated key="public-routes" fallback={<Outlet />}>
                      <NavigateToResource fallbackTo="/" />
                    </Authenticated>
                  }
                >
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                </Route>

                <Route
                  element={
                    <Authenticated key="private-routes" fallback={<Login />}>
                      <Layout>
                        <Outlet />
                      </Layout>
                    </Authenticated>
                  }
                >
                  <Route path="/" element={<Dashboard />} />

                  <Route path="subjects">
                    <Route
                      index
                      element={
                        <RoleGate roles={[UserRole.ADMIN, UserRole.TEACHER]}>
                          <SubjectsList />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="create"
                      element={
                        <RoleGate roles={[UserRole.ADMIN]}>
                          <SubjectsCreate />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="show/:id"
                      element={
                        <RoleGate roles={[UserRole.ADMIN, UserRole.TEACHER]}>
                          <SubjectsShow />
                        </RoleGate>
                      }
                    />
                  </Route>

                  <Route path="departments">
                    <Route
                      index
                      element={
                        <RoleGate roles={[UserRole.ADMIN, UserRole.TEACHER]}>
                          <DepartmentsList />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="create"
                      element={
                        <RoleGate roles={[UserRole.ADMIN]}>
                          <DepartmentsCreate />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="show/:id"
                      element={
                        <RoleGate roles={[UserRole.ADMIN, UserRole.TEACHER]}>
                          <DepartmentShow />
                        </RoleGate>
                      }
                    />
                  </Route>

                  <Route path="faculty">
                    <Route
                      index
                      element={
                        <RoleGate roles={[UserRole.ADMIN]}>
                          <FacultyList />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="show/:id"
                      element={
                        <RoleGate roles={[UserRole.ADMIN]}>
                          <FacultyShow />
                        </RoleGate>
                      }
                    />
                  </Route>

                  <Route path="enrollments">
                    <Route
                      path="create"
                      element={
                        <RoleGate roles={[UserRole.STUDENT]}>
                          <EnrollmentsCreate />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="join"
                      element={
                        <RoleGate roles={[UserRole.STUDENT]}>
                          <EnrollmentsJoin />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="mine"
                      element={
                        <RoleGate roles={[UserRole.STUDENT]}>
                          <MyClasses />
                        </RoleGate>
                      }
                    />
                    <Route
                      path="confirm"
                      element={
                        <RoleGate roles={[UserRole.STUDENT]}>
                          <EnrollmentConfirm />
                        </RoleGate>
                      }
                    />
                  </Route>

                  <Route path="classes">
                    <Route index element={<ClassesList />} />
                    <Route
                      path="create"
                      element={
                        <RoleGate roles={[UserRole.ADMIN, UserRole.TEACHER]}>
                          <ClassesCreate />
                        </RoleGate>
                      }
                    />
                    <Route path="show/:id" element={<ClassesShow />} />
                  </Route>
                </Route>
              </Routes>

              <Toaster />
              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
            </Refine>
          </DevtoolsProvider>
        </ThemeProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
