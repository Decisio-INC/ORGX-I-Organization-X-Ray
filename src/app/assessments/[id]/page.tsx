import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import {
  getAssessmentAnswersForUser,
  getAssessmentForUser,
  requireOrgMembership,
} from "@/lib/db/repository";
import { QuestionnaireClient } from "@/components/QuestionnaireClient";

async function AssessmentContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/sign-in");
  }

  const { id } = await params;
  const assessment = getAssessmentForUser(session.userId, id);
  if (!assessment) {
    notFound();
  }

  if (assessment.status === "completed") {
    redirect(`/assessments/${id}/results`);
  }

  const { organization, profile } = requireOrgMembership(
    session.userId,
    assessment.organizationId
  );
  const initialAnswers = getAssessmentAnswersForUser(session.userId, id);

  return (
    <QuestionnaireClient
      assessmentId={assessment.id}
      organizationName={organization.name}
      headcountBand={profile.headcountBand}
      initialAnswers={initialAnswers}
    />
  );
}

export default function AssessmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-5 py-12 text-sm text-[var(--ink-muted)]">
          Loading diagnostic questionnaire...
        </div>
      }
    >
      <AssessmentContent params={params} />
    </Suspense>
  );
}
