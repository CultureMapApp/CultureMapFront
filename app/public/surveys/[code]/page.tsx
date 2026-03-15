'use client';

import { use } from 'react';
import { SurveyPage } from '@/components/survey/survey-page';

export default function PublicSurveyRoute({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);

  return <SurveyPage surveyCode={code} isPublic />;
}
