import { getSupabaseAdmin } from './supabase/server.js';

/** 科目名・科目コードの部分一致でシラバスを引く（30 件まで）。/api/data/syllabus-search と /api/agent/v1/syllabus で共用 */
export async function searchSyllabus({ q, year, quarter = '' }) {
  const sb = getSupabaseAdmin();
  let query = sb.from('syllabus_courses')
    .select('code,name,teacher,day,per,period_start,period_end,room,quarter,syllabus_url,school,requirement')
    .eq('year', year);

  if (quarter) {
    // Sanitize: escape PostgREST special characters to prevent filter injection
    const safeQuarter = quarter.slice(0, 20).replace(/[,%()]/g, '');
    query = query.ilike('quarter', `%${safeQuarter}%`);
  }

  // Sanitize search query: escape PostgREST filter injection characters
  // The .or() method interpolates strings directly into PostgREST filter syntax,
  // so commas and parentheses can inject additional filter conditions.
  const safeQ = q.slice(0, 100).replace(/[,%()]/g, '');
  if (!safeQ) return [];

  query = query.or(`name.ilike.%${safeQ}%,code.ilike.%${safeQ}%`);
  query = query.limit(30);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}
