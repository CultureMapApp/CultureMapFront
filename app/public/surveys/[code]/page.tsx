'use client';

import { SurveyPage } from '@/components/survey/survey-page';

export default function PublicSurveyRoute({ params }: { params: { code: string } }) {
  return <SurveyPage surveyCode={params.code} isPublic />;
}
