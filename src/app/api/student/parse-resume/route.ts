import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/middleware';

// Comprehensive skill dictionary mapped to categories
const SKILL_DICT: Record<string, string[]> = {
  languages: ['java', 'python', 'javascript', 'typescript', 'c', 'cpp', 'c++', 'c#', 'go', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'sql', 'html', 'css', 'sass', 'less', 'shell', 'bash', 'perl', 'lua', 'haskell', 'elixir', 'dart', 'objective-c'],
  frontend: ['react', 'angular', 'vue', 'vuejs', 'svelte', 'nextjs', 'next.js', 'nuxt', 'gatsby', 'remix', 'astro', 'jquery', 'bootstrap', 'tailwind', 'tailwindcss', 'material ui', 'mui', 'chakra ui', 'storybook', 'redux', 'zustand', 'mobx', 'webpack', 'vite', 'esbuild', 'parcel', 'flutter', 'react native', 'ionic', 'expo'],
  backend: ['nodejs', 'node.js', 'express', 'nestjs', 'fastapi', 'django', 'flask', 'spring', 'spring boot', 'springboot', 'hibernate', 'gin', 'fiber', 'fasthttp', 'laravel', 'rails', 'ruby on rails', 'asp.net', 'dotnet', 'struts', 'j2ee', 'servlet', 'jsp', 'expressjs', 'koa', 'hapi', 'socket.io', 'grpc', 'graphql', 'rest', 'rest api', 'microservices', 'api'],
  database: ['mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'elasticsearch', 'sqlite', 'oracle', 'sql server', 'mssql', 'dynamodb', 'cassandra', 'neo4j', 'firestore', 'supabase', 'prisma', 'sequelize', 'typeorm', 'mongoose', 'drizzle', 'sqlalchemy', 'firebase', 'couchdb', 'mariadb', 'memcached'],
  devops: ['docker', 'kubernetes', 'k8s', 'aws', 'azure', 'gcp', 'google cloud', 'terraform', 'ansible', 'jenkins', 'ci/cd', 'cicd', 'github actions', 'gitlab ci', 'circleci', 'travis', 'nginx', 'apache', 'linux', 'unix', 'bash scripting', 'shell scripting', 'vagrant', 'helm', 'istio', 'prometheus', 'grafana', 'datadog', 'cloudwatch', 's3', 'ec2', 'lambda', 'cloud functions', 'serverless'],
  tools: ['git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'vs code', 'intellij', 'eclipse', 'postman', 'swagger', 'figma', 'sketch', 'adobe xd', 'junit', 'mocha', 'jest', 'pytest', 'selenium', 'cypress', 'playwright', 'maven', 'gradle', 'npm', 'yarn', 'pnpm', 'pip', 'pipenv', 'conda', 'microsoft office', 'excel', 'power bi', 'tableau'],
  ml: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'sklearn', 'numpy', 'pandas', 'matplotlib', 'seaborn', 'opencv', 'nlp', 'natural language processing', 'computer vision', 'reinforcement learning', 'nltk', 'spacy', 'hugging face', 'transformers', 'langchain', 'openai', 'gpt', 'llm', 'neural network', 'cnn', 'rnn', 'lstm', 'bert', 'gpt-4', 'stable diffusion'],
  concepts: ['agile', 'scrum', 'kanban', 'oop', 'object oriented', 'design patterns', 'solid principles', 'clean code', 'tdd', 'test driven', 'restful', 'soa', 'event driven', 'domain driven design', 'ci cd', 'devops', 'sre', 'site reliability', 'system design', 'data structures', 'algorithms', 'os', 'operating systems', 'computer networks', 'dbms', 'cn', 'os concepts'],
  soft_skills: [
    'communication', 'leadership', 'teamwork', 'collaboration', 'collaborative',
    'problem solving', 'analytical problem solving', 'critical thinking', 'analytical thinking',
    'analytical mindset', 'time management', 'adaptability', 'creativity', 'conflict resolution',
    'attention to detail', 'decision making', 'interpersonal', 'presentation', 'negotiation',
    'active listening', 'empathy', 'self-motivated', 'self motivated', 'team player',
    'work ethic', 'project management', 'public speaking', 'relationship building',
    'organizational skills', 'problem-solving'
  ],
};

export async function POST(request: NextRequest) {
  return withAuth(request, async (payload, req) => {
    const body = await req.json();
    const { resumeText } = body;

    if (!resumeText || typeof resumeText !== 'string') {
      return NextResponse.json(
        { error: 'resumeText is required — provide the raw text content of the resume' },
        { status: 400 }
      );
    }

    if (resumeText.length < 20) {
      return NextResponse.json(
        { error: 'Resume text is too short to extract meaningful skills' },
        { status: 400 }
      );
    }

    const lowerText = resumeText.toLowerCase();

    // Extract matched skills with their categories
    const extracted: Array<{ skill: string; category: string; confidence: 'high' | 'medium' | 'low' }> = [];

    for (const [category, keywords] of Object.entries(SKILL_DICT)) {
      for (const keyword of keywords) {
        // Use word boundary matching for multi-word terms, includes for single words
        const isMatch = keyword.includes(' ')
          ? lowerText.includes(keyword)
          : new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(resumeText);

        if (isMatch) {
          // Confidence scoring: check surrounding context
          let confidence: 'high' | 'medium' | 'low' = 'low';

          // High confidence: mentioned in a skills/technologies section or project context
          const highContext = /skills|technologies|tech stack|proficient|expert|experienced|proficiency/i;
          const medContext = /project|internship|work|developed|built|implemented|created|used|worked|designed|architected/i;

          // Check if the keyword appears near context indicators
          const keywordIdx = lowerText.indexOf(keyword);
          const surroundingText = lowerText.substring(
            Math.max(0, keywordIdx - 100),
            Math.min(lowerText.length, keywordIdx + keyword.length + 100)
          );

          if (highContext.test(surroundingText)) {
            confidence = 'high';
          } else if (medContext.test(surroundingText)) {
            confidence = 'medium';
          }

          // Normalize skill name (capitalize properly)
          const normalizedName = keyword
            .split(/[\s.-]/)
            .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join(' ');

          // Avoid duplicates (e.g., "Node.js" and "NodeJS")
          const isDup = extracted.some(
            e => e.skill.toLowerCase().replace(/[\s.-]/g, '') === normalizedName.toLowerCase().replace(/[\s.-]/g, '')
          );

          if (!isDup) {
            extracted.push({ skill: normalizedName, category, confidence });
          }
        }
      }
    }

    // Sort: high confidence first, then by category
    const priority = { high: 0, medium: 1, low: 2 };
    extracted.sort((a, b) => priority[a.confidence] - priority[b.confidence] || a.category.localeCompare(b.category));

    // Count by category
    const categoryBreakdown: Record<string, number> = {};
    for (const item of extracted) {
      categoryBreakdown[item.category] = (categoryBreakdown[item.category] || 0) + 1;
    }

    // Also extract project titles (lines that look like project headings) and categorize them.
    const excludePatterns = /\b(college|university|school|institute|academy|education|degree|b\.tech|m\.tech|hsc|sslc|intern|internship|experience|employer|hiring|company)\b/i;
    const projectKeywords = /\b(system|app|platform|portal|engine|tool|bot|dashboard|website|web\s*app|api|service)s?\b/i;

    const rawProjectLines = resumeText
      .split('\n')
      .map(line => line.trim())
      .filter(line => {
        if (!line) return false;
        if (excludePatterns.test(line)) return false;
        return (
          /^(project|academic project|personal project|major project|minor project|capstone|thesis)[:\s]/i.test(line) ||
          (/^(?!#)(?!-)(?!•)(?!·).{5,120}$/.test(line) && projectKeywords.test(line))
        );
      })
      .map(line => line.replace(/^[\s\-#•·:]+/, '').trim())
      .filter(Boolean)
      .slice(0, 6);

    const detectProjectCategory = (title: string) => {
      const lower = title.toLowerCase();
      if (/\b(machine learning|deep learning|nlp|computer vision|data analytics|data science|prediction|model|tensorflow|pytorch|keras|scikit-learn|sklearn)\b/.test(lower)) {
        return 'Machine Learning';
      }
      if (/\b(web|website|web app|web application|frontend|back end|backend|react|next\.js|angular|vue|svelte|bootstrap|tailwind|ui|ux|portal)\b/.test(lower)) {
        return 'Web Application';
      }
      if (/\b(mobile|android|ios|flutter|react native|xamarin|swift|kotlin)\b/.test(lower)) {
        return 'Mobile App';
      }
      if (/\b(api|service|microservice|backend|server|node\.js|express|django|flask|spring|spring boot|graphql|rest)\b/.test(lower)) {
        return 'Backend Service';
      }
      if (/\b(data analytics|dashboard|report|visualization|business intelligence|power bi|tableau|excel|sql|postgres|mongodb|database)\b/.test(lower)) {
        return 'Data / Analytics';
      }
      if (/\b(automation|tool|bot|script|pipeline|workflow|integration)\b/.test(lower)) {
        return 'Automation / Tooling';
      }
      return 'Project';
    };

    const projects = rawProjectLines.map(title => ({
      title,
      category: detectProjectCategory(title),
    }));

    // Update the student's extractedSkills in the database
    const skillNames = extracted.map(e => e.skill);
    const skillsString = skillNames.join(',');

    if (payload.role === 'STUDENT') {
      const profile = await db.studentProfile.findUnique({ where: { userId: payload.userId } });
      if (profile) {
        await db.studentProfile.update({
          where: { id: profile.id },
          data: { 
            extractedSkills: skillsString,
            resumeUrl: resumeText,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      extractedSkills: extracted,
      skillCount: extracted.length,
      categoryBreakdown,
      projects,
      skillsString,
      summary: `Extracted ${extracted.length} technical skills across ${Object.keys(categoryBreakdown).length} categories from the resume.`,
    });
  }, ['STUDENT', 'TPO']);
}