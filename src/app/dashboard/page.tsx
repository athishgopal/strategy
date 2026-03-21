// This is a server component that fetches data
import { getAllSubjects } from '@/app/actions/subjects';
import { calculateSubjectGpaAction } from '@/app/actions/academics';
import DashboardClient from '@/components/DashboardClient';

// Default student ID for single-user system (Phase 0)
const DEFAULT_STUDENT_ID = 1;

export default async function DashboardPage() {
  try {
    // Fetch all subjects from database
    const subjectsResponse = await getAllSubjects();
    const subjects = subjectsResponse.success ? subjectsResponse.data : [];

    // Calculate metrics for each subject
    const subjectsWithMetrics = await Promise.all(
      subjects.map(async (subject) => {
        try {
          const gpaResult = await calculateSubjectGpaAction(subject.id, DEFAULT_STUDENT_ID);
          const gpa = gpaResult.success ? gpaResult.data?.gpa || 0 : 0;
          
          return {
            ...subject,
            targetGp: parseFloat(subject.targetGp || '0'),
            calculatedGpa: gpa,
          };
        } catch {
          return {
            ...subject,
            targetGp: parseFloat(subject.targetGp || '0'),
            calculatedGpa: 0,
          };
        }
      })
    );

    // Calculate overall metrics
    const overallGpa = subjectsWithMetrics.length > 0
      ? subjectsWithMetrics.reduce((sum, s) => sum + (s.calculatedGpa * s.credits), 0) / 
        subjectsWithMetrics.reduce((sum, s) => sum + s.credits, 0)
      : 0;

    const subjectsAtRisk = subjectsWithMetrics.filter(s => s.calculatedGpa < s.targetGp).length;

    return (
      <DashboardClient
        subjects={subjectsWithMetrics}
        overallGpa={overallGpa}
        subjectsAtRisk={subjectsAtRisk}
      />
    );
  } catch (error) {
    console.error('Dashboard data fetch error:', error);
    // Fall back to client component with error state
    return <DashboardClient subjects={[]} overallGpa={0} subjectsAtRisk={0} />;
  }
}
