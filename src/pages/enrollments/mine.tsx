import { useLink, useList } from "@refinedev/core";

import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb";
import { ListView } from "@/components/refine-ui/views/list-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Department, Subject, User } from "@/types";

type MyEnrollment = {
  id: number;
  class?: {
    id: number;
    name: string;
    description?: string | null;
    status: "active" | "inactive" | "archived";
    bannerUrl?: string | null;
  };
  subject?: Pick<Subject, "id" | "name" | "code">;
  department?: Pick<Department, "id" | "name">;
  teacher?: Pick<User, "id" | "name">;
};

const MyClasses = () => {
  const { query } = useList<MyEnrollment>({
    resource: "enrollments",
    pagination: { pageSize: 100 },
  });
  const Link = useLink();
  const enrollments = query.data?.data ?? [];

  return (
    <ListView>
      <Breadcrumb />
      <div>
        <h1 className="page-title">My Classes</h1>
        <p className="text-muted-foreground">
          Classes you have joined and your learning details.
        </p>
      </div>

      {query.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading your classes...</p>
      ) : query.isError ? (
        <p className="text-sm text-destructive">
          Failed to load your classes. Please try again.
        </p>
      ) : enrollments.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 pt-6">
            <p className="text-muted-foreground">
              You have not joined any classes yet.
            </p>
            <Button asChild>
              <Link to="/classes">Browse classes</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {enrollments.map((enrollment) => (
            <Card key={enrollment.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle>{enrollment.class?.name ?? "Class"}</CardTitle>
                  {enrollment.class?.status && (
                    <Badge>{enrollment.class.status}</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {enrollment.subject?.name ?? "Subject"}{" "}
                  {enrollment.subject?.code
                    ? `(${enrollment.subject.code})`
                    : ""}
                </p>
                {enrollment.department?.name && (
                  <p className="text-sm">
                    Department: {enrollment.department.name}
                  </p>
                )}
                <p className="text-sm">
                  Teacher: {enrollment.teacher?.name ?? "Not assigned"}
                </p>
                {enrollment.class?.id && (
                  <Button asChild variant="outline">
                    <Link to={`/classes/show/${enrollment.class.id}`}>
                      View class
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </ListView>
  );
};

export default MyClasses;
