import { NextResponse } from 'next/server';
import { getCustomizationConfig, saveCustomizationConfig } from '@/lib/customizationStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = getCustomizationConfig();
    const rubric = config.evaluationRubric || {
      totalMarks: 40,
      categories: [
        { id: 'cat_logic', key: 'logic', name: 'Algorithm / Logic', maxMarks: 10 },
        { id: 'cat_execution', key: 'execution', name: 'Program Execution', maxMarks: 10 },
        { id: 'cat_output', key: 'output', name: 'Output / Accuracy', maxMarks: 10 },
        { id: 'cat_quality', key: 'quality', name: 'Code Quality', maxMarks: 10 }
      ]
    };
    return NextResponse.json({ success: true, rubric });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { categories, totalMarks } = body;
    if (!categories || !Array.isArray(categories) || categories.length !== 4) {
      return NextResponse.json({ success: false, error: 'Exactly 4 assessment categories are required.' }, { status: 400 });
    }

    const calculatedTotal = categories.reduce((sum, c) => sum + (parseFloat(c.maxMarks) || 0), 0);
    const updatedRubric = {
      totalMarks: totalMarks !== undefined ? parseFloat(totalMarks) : calculatedTotal,
      categories: categories.map((c, i) => ({
        id: c.id || `cat_${i + 1}`,
        key: c.key || `cat_${i + 1}`,
        name: String(c.name || `Category ${i + 1}`).trim(),
        maxMarks: parseFloat(c.maxMarks) || 10
      }))
    };

    saveCustomizationConfig({ evaluationRubric: updatedRubric });

    return NextResponse.json({ success: true, rubric: updatedRubric, message: 'Assessment Rubric updated successfully.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
