import { NextResponse } from 'next/server';
import { getCustomizationConfig } from '@/lib/customizationStore';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const sectionParam = (searchParams.get('section') || '').toUpperCase();

    const config = getCustomizationConfig();

    // Check if student's section is targeted
    const isSectionTargeted = !sectionParam || 
      (config.selectedSections && config.selectedSections.some(s => s.toUpperCase() === sectionParam || sectionParam.includes(s.toUpperCase())));

    return NextResponse.json({
      success: true,
      isTargeted: isSectionTargeted,
      videoTraining: config.videoTraining,
      codespace: config.codespace,
      modulesEnabled: config.modulesEnabled
    });
  } catch (error) {
    console.error('GET /api/student/customization error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch student customization.' }, { status: 500 });
  }
}
