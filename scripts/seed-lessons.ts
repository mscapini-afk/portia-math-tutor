/**
 * Seed script to populate Supabase with lesson data
 *
 * Usage:
 *   npx ts-node scripts/seed-lessons.ts
 *
 * Requires environment variables:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

const LESSON_FILES = ['addition.json', 'subtraction.json', 'multiplication.json', 'division.json', 'fractions.json'];

async function seed() {
  console.log('🌱 Starting seed...');

  for (const file of LESSON_FILES) {
    const filePath = path.join(__dirname, '..', 'src', 'data', 'lessons', file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    // Upsert topic
    const { data: topic, error: topicError } = await supabase
      .from('topics')
      .upsert(
        {
          name: data.topic.name,
          display_name: data.topic.displayName,
          description: data.topic.description,
          sort_order: data.topic.sortOrder,
          icon_url: data.topic.iconUrl,
        },
        { onConflict: 'name' }
      )
      .select()
      .single();

    if (topicError) {
      console.error(`Error upserting topic ${data.topic.name}:`, topicError);
      continue;
    }

    console.log(`✅ Topic: ${topic.display_name}`);

    // Insert lessons
    for (const lessonData of data.lessons) {
      // Check if lesson already exists
      const { data: existingLesson } = await supabase
        .from('lessons')
        .select('id')
        .eq('topic_id', topic.id)
        .eq('title', lessonData.title)
        .single();

      let lessonId: string;

      if (existingLesson) {
        lessonId = existingLesson.id;
        console.log(`   📝 Lesson exists: ${lessonData.title}`);
      } else {
        const { data: lesson, error: lessonError } = await supabase
          .from('lessons')
          .insert({
            topic_id: topic.id,
            title: lessonData.title,
            description: lessonData.description,
            difficulty: lessonData.difficulty,
            sort_order: lessonData.sortOrder,
          })
          .select()
          .single();

        if (lessonError) {
          console.error(`   Error inserting lesson ${lessonData.title}:`, lessonError);
          continue;
        }

        lessonId = lesson.id;
        console.log(`   📖 Lesson created: ${lessonData.title}`);
      }

      // Delete existing steps and re-insert (idempotent)
      await supabase.from('lesson_steps').delete().eq('lesson_id', lessonId);

      const steps = lessonData.steps.map((step: { stepNumber: number; title: string; content: string; example?: string; hint?: string }) => ({
        lesson_id: lessonId,
        step_number: step.stepNumber,
        title: step.title,
        content: step.content,
        example: step.example || null,
        hint: step.hint || null,
      }));

      const { error: stepsError } = await supabase.from('lesson_steps').insert(steps);

      if (stepsError) {
        console.error(`   Error inserting steps for ${lessonData.title}:`, stepsError);
      } else {
        console.log(`      ${steps.length} steps inserted`);
      }
    }
  }

  console.log('\n🎉 Seed complete!');
}

seed().catch(console.error);
