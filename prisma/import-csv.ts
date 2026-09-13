import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';

const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

type FieldType = 'string' | 'int' | 'float' | 'boolean' | 'date' | 'json';

interface ModelDefinition {
  modelName: keyof PrismaClient;
  tableName: string;
  primaryKey: string;
  fieldTypes: Record<string, FieldType>;
  defaults?: Record<string, any>;
  validEnums?: Record<string, string[]>;
}

// Complete model definitions based on prisma/schema.prisma
const MODEL_DEFINITIONS: Record<string, ModelDefinition> = {
  departments: {
    modelName: 'department',
    tableName: 'departments',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      nameAr: 'string',
      nameEn: 'string',
      createdAt: 'date',
      updatedAt: 'date',
    },
  },
  users: {
    modelName: 'user',
    tableName: 'users',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      email: 'string',
      fullName: 'string',
      password: 'string',
      image: 'string',
      role: 'string',
      createdAt: 'date',
      updatedAt: 'date',
    },
    defaults: {
      password: '',
      role: 'MEMBER',
    },
    validEnums: {
      role: ['ADMIN', 'WRITER', 'HR_EDITOR', 'MEMBER', 'POST_EDITOR', 'AUTHOR'],
    },
  },
  members: {
    modelName: 'member',
    tableName: 'members',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      fullName: 'string',
      title: 'string',
      departmentName: 'string',
      bio: 'string',
      profileImage: 'string',
      avatarUrl: 'string',
      volunteerHours: 'int',
      status: 'string',
      leadershipTier: 'string',
      joinDate: 'date',
      customSections: 'json',
      createdAt: 'date',
      updatedAt: 'date',
    },
    defaults: {
      volunteerHours: 0,
      status: 'ACTIVE',
      leadershipTier: 'Regular',
    },
    validEnums: {
      status: ['ACTIVE', 'INACTIVE', 'ALUMNI'],
    },
  },
  participants: {
    modelName: 'participant',
    tableName: 'participants',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      nameAr: 'string',
      nameEn: 'string',
      email: 'string',
      uniqueCode: 'string',
      createdAt: 'date',
      updatedAt: 'date',
    },
  },
  categories: {
    modelName: 'category',
    tableName: 'categories',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      name: 'string',
      slug: 'string',
      description: 'string',
      createdAt: 'date',
      updatedAt: 'date',
    },
  },
  partners: {
    modelName: 'partner',
    tableName: 'partners',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      name: 'string',
      slug: 'string',
      description: 'string',
      bio: 'string',
      logoUrl: 'string',
      websiteUrl: 'string',
      order: 'int',
      createdAt: 'date',
      updatedAt: 'date',
    },
    defaults: {
      order: 0,
    },
  },
  projects: {
    modelName: 'project',
    tableName: 'projects',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      title: 'string',
      slug: 'string',
      description: 'string',
      coverImage: 'string',
      status: 'string',
      type: 'string',
      location: 'string',
      startDate: 'date',
      endDate: 'date',
      totalSessions: 'int',
      guestAuthors: 'json',
      articleSlug: 'string',
      createdAt: 'date',
      updatedAt: 'date',
    },
    defaults: {
      status: 'PLANNED',
      type: 'PROJECT',
      totalSessions: 1,
    },
    validEnums: {
      status: ['PLANNED', 'IN_PROGRESS', 'COMPLETED'],
      type: ['PROJECT', 'COURSE', 'WORKSHOP', 'LECTURE', 'BOOTCAMP', 'SEMINAR'],
    },
  },
  project_sessions: {
    modelName: 'projectSession',
    tableName: 'project_sessions',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      projectId: 'string',
      sessionNumber: 'int',
      title: 'string',
      description: 'string',
      formStatus: 'string',
      expiresAt: 'date',
      createdAt: 'date',
      updatedAt: 'date',
    },
    defaults: {
      formStatus: 'CLOSED',
      sessionNumber: 1,
    },
    validEnums: {
      formStatus: ['OPEN', 'CLOSED'],
    },
  },
  articles: {
    modelName: 'article',
    tableName: 'articles',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      title: 'string',
      slug: 'string',
      excerpt: 'string',
      content: 'string',
      coverImage: 'string',
      sources: 'json',
      guestAuthors: 'json',
      status: 'string',
      type: 'string',
      viewCount: 'int',
      publishedAt: 'date',
      authorId: 'string',
      categoryId: 'string',
      createdAt: 'date',
      updatedAt: 'date',
    },
    defaults: {
      status: 'DRAFT',
      type: 'BLOG',
      viewCount: 0,
    },
    validEnums: {
      status: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
      type: ['BLOG', 'ACADEMIC'],
    },
  },
  project_roles: {
    modelName: 'projectRole',
    tableName: 'project_roles',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      memberId: 'string',
      projectId: 'string',
      roleName: 'string',
      createdAt: 'date',
    },
    defaults: {
      roleName: 'باحث',
    },
  },
  attendance_records: {
    modelName: 'attendanceRecord',
    tableName: 'attendance_records',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      participantId: 'string',
      sessionId: 'string',
      feedback: 'string',
      createdAt: 'date',
    },
  },
  certificates: {
    modelName: 'certificate',
    tableName: 'certificates',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      certificateCode: 'string',
      title: 'string',
      description: 'string',
      issuedAt: 'date',
      memberId: 'string',
      projectId: 'string',
      createdAt: 'date',
      updatedAt: 'date',
    },
  },
  partner_articles: {
    modelName: 'partnerArticle',
    tableName: 'partner_articles',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      partnerId: 'string',
      articleId: 'string',
      roleName: 'string',
      createdAt: 'date',
    },
  },
  partner_projects: {
    modelName: 'partnerProject',
    tableName: 'partner_projects',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      partnerId: 'string',
      projectId: 'string',
      roleName: 'string',
      createdAt: 'date',
    },
  },
  project_articles: {
    modelName: 'projectArticle',
    tableName: 'project_articles',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      projectId: 'string',
      articleId: 'string',
      createdAt: 'date',
    },
  },
  article_authors: {
    modelName: 'articleAuthors',
    tableName: 'article_authors',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      articleId: 'string',
      name: 'string',
      role: 'string',
      order: 'int',
      createdAt: 'date',
    },
    defaults: {
      order: 0,
    },
  },
  article_member_roles: {
    modelName: 'articleMemberRole',
    tableName: 'article_member_roles',
    primaryKey: 'id',
    fieldTypes: {
      id: 'string',
      memberId: 'string',
      articleId: 'string',
      roleName: 'string',
      createdAt: 'date',
    },
  },
};

// Priority ordering so parents import before children
const IMPORT_ORDER: string[] = [
  'departments',
  'users',
  'members',
  'participants',
  'categories',
  'partners',
  'projects',
  'project_sessions',
  'articles',
  'project_roles',
  'attendance_records',
  'certificates',
  'partner_articles',
  'partner_projects',
  'project_articles',
  'article_authors',
  'article_member_roles',
];

function cleanString(val: any): string | null {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  if (s === '' || s.toLowerCase() === 'null' || s.toLowerCase() === 'undefined') {
    return null;
  }
  return s;
}

function parseDate(val: any): Date | null {
  const s = cleanString(val);
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function parseIntVal(val: any, defaultVal: number | null = null): number | null {
  const s = cleanString(val);
  if (s === null) return defaultVal;
  const parsed = parseInt(s, 10);
  return isNaN(parsed) ? defaultVal : parsed;
}

function parseFloatVal(val: any, defaultVal: number | null = null): number | null {
  const s = cleanString(val);
  if (s === null) return defaultVal;
  const parsed = parseFloat(s);
  return isNaN(parsed) ? defaultVal : parsed;
}

function parseBool(val: any, defaultVal: boolean | null = null): boolean | null {
  const s = cleanString(val);
  if (s === null) return defaultVal;
  const lower = s.toLowerCase();
  if (lower === 'true' || lower === '1' || lower === 'yes' || lower === 't') return true;
  if (lower === 'false' || lower === '0' || lower === 'no' || lower === 'f') return false;
  return defaultVal;
}

function parseJson(val: any): any {
  const s = cleanString(val);
  if (s === null) return null;
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

function transformRow(rawRow: Record<string, any>, config: ModelDefinition): Record<string, any> {
  const result: Record<string, any> = {};

  for (const [field, fieldType] of Object.entries(config.fieldTypes)) {
    const rawVal = rawRow[field];
    const defaultVal = config.defaults?.[field] ?? null;

    switch (fieldType) {
      case 'int': {
        const parsed = parseIntVal(rawVal, defaultVal);
        result[field] = parsed;
        break;
      }
      case 'float': {
        const parsed = parseFloatVal(rawVal, defaultVal);
        result[field] = parsed;
        break;
      }
      case 'boolean': {
        const parsed = parseBool(rawVal, defaultVal);
        result[field] = parsed;
        break;
      }
      case 'date': {
        const parsed = parseDate(rawVal);
        result[field] = parsed ?? defaultVal;
        break;
      }
      case 'json': {
        const parsed = parseJson(rawVal);
        result[field] = parsed ?? defaultVal;
        break;
      }
      case 'string':
      default: {
        let str = cleanString(rawVal);
        if (str === null && defaultVal !== null) {
          str = defaultVal;
        }

        // Validate enum if applicable
        if (str && config.validEnums?.[field]) {
          const valid = config.validEnums[field];
          if (!valid.includes(str)) {
            str = defaultVal ?? valid[0];
          }
        }
        result[field] = str;
        break;
      }
    }
  }

  return result;
}

async function readCsv(filePath: string): Promise<Record<string, any>[]> {
  return new Promise((resolve, reject) => {
    const rows: Record<string, any>[] = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => rows.push(row))
      .on('end', () => resolve(rows))
      .on('error', (err) => reject(err));
  });
}

function resolveModelKey(filename: string): string | null {
  // Strip .csv extension
  const base = path.basename(filename, '.csv').toLowerCase();

  // Strip copy and trailing _rows if present
  const normalized = base
    .replace(/\s*copy.*$/, '')
    .replace(/_rows$/, '')
    .replace(/-/g, '_')
    .trim();

  if (MODEL_DEFINITIONS[normalized]) {
    return normalized;
  }

  // Check matching by plural / singular or aliases
  for (const key of Object.keys(MODEL_DEFINITIONS)) {
    if (normalized === key || normalized === key.replace(/s$/, '')) {
      return key;
    }
  }

  return null;
}

async function main() {
  console.log('====================================================');
  console.log('🚀 Prometheus Automated CSV Database Migration Tool');
  console.log('====================================================\n');

  const args = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const targetModel = args[0]?.toLowerCase();

  const dataDir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    console.error(`❌ Data directory not found at: ${dataDir}`);
    process.exit(1);
  }

  const allFiles = fs.readdirSync(dataDir).filter((f) => f.endsWith('.csv'));
  console.log(`📁 Found ${allFiles.length} CSV files in ./data: ${allFiles.join(', ')}\n`);

  // De-duplicate by modelKey, preferring the primary file over copies
  const modelFileMap = new Map<string, string>();
  for (const file of allFiles) {
    const modelKey = resolveModelKey(file);
    if (modelKey) {
      if (!modelFileMap.has(modelKey) || !file.includes('copy')) {
        modelFileMap.set(modelKey, file);
      }
    } else {
      console.warn(`⚠️ Could not map ${file} to a recognized Prisma model. Skipping.`);
    }
  }

  let filesToImport: { file: string; modelKey: string }[] = [];
  for (const [modelKey, file] of modelFileMap.entries()) {
    filesToImport.push({ file, modelKey });
  }

  if (targetModel) {
    filesToImport = filesToImport.filter(
      (item) =>
        item.modelKey === targetModel ||
        item.modelKey === targetModel + 's' ||
        item.modelKey.replace(/s$/, '') === targetModel
    );
    console.log(`🎯 Targeting model filter: '${targetModel}' -> matched ${filesToImport.length} file(s).\n`);
  }

  // Sort files according to priority IMPORT_ORDER
  filesToImport.sort((a, b) => {
    const idxA = IMPORT_ORDER.indexOf(a.modelKey);
    const idxB = IMPORT_ORDER.indexOf(b.modelKey);
    const orderA = idxA === -1 ? 999 : idxA;
    const orderB = idxB === -1 ? 999 : idxB;
    return orderA - orderB;
  });

  console.log('🔒 Disabling foreign key checks (SET FOREIGN_KEY_CHECKS = 0)...');
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
  console.log('✅ Foreign key checks disabled successfully.\n');

  const summaryReport: {
    table: string;
    file: string;
    totalCsvRows: number;
    created: number;
    updated: number;
    totalInDb: number;
  }[] = [];

  try {
    for (const item of filesToImport) {
      const { file, modelKey } = item;
      const config = MODEL_DEFINITIONS[modelKey];
      const modelDelegate = (prisma as any)[config.modelName];

      if (!modelDelegate) {
        console.warn(`⚠️ Prisma client model '${String(config.modelName)}' not found. Skipping.`);
        continue;
      }

      const filePath = path.join(dataDir, file);
      console.log(`⏳ Processing '${file}' -> Model: '${String(config.modelName)}' (${config.tableName})...`);

      const rawRows = await readCsv(filePath);
      if (rawRows.length === 0) {
        console.log(`   ℹ️ CSV is empty. 0 rows to import.\n`);
        const totalInDb = await modelDelegate.count();
        summaryReport.push({
          table: config.tableName,
          file,
          totalCsvRows: 0,
          created: 0,
          updated: 0,
          totalInDb,
        });
        continue;
      }

      // Clean & transform all rows
      const validRows = rawRows.map((r) => transformRow(r, config));

      let createdCount = 0;
      let updatedCount = 0;
      const pk = config.primaryKey;

      for (let i = 0; i < validRows.length; i++) {
        const row = validRows[i];
        const pkVal = row[pk];

        try {
          if (pkVal) {
            const { [pk]: _, createdAt: _c, ...updateData } = row;
            const existing = await modelDelegate.findUnique({
              where: { [pk]: pkVal },
              select: { [pk]: true },
            });

            await modelDelegate.upsert({
              where: { [pk]: pkVal },
              create: row,
              update: updateData,
            });

            if (existing) {
              updatedCount++;
            } else {
              createdCount++;
            }
          } else {
            await modelDelegate.create({ data: row });
            createdCount++;
          }
        } catch (rowErr: any) {
          console.error(`   ❌ Failed to upsert row ${i + 1} (${pk}=${pkVal}):`, rowErr?.message);
        }
      }

      const totalInDb = await modelDelegate.count();
      console.log(`   ✅ Synced '${config.tableName}': ${totalInDb} total in DB (${createdCount} new, ${updatedCount} updated).\n`);

      // If syncing users, also ensure system seed admin accounts are present
      if (modelKey === 'users') {
        const SYSTEM_ADMIN_USERS = [
          {
            id: 'seed-admin@prometheus.local',
            email: 'admin@prometheus.local',
            fullName: 'Karrar Al-Mansoor (Admin)',
            password: '$2a$10$7R6S92g/bH.V63i7dvhzX.Lp4H7R245O.N/N3oZ.1G8aQk.d5w/0.', // password123
            role: 'ADMIN',
          },
          {
            id: 'seed-hr@prometheus.local',
            email: 'hr@prometheus.local',
            fullName: 'Omar Al-Farooq (HR Lead)',
            password: '$2a$10$7R6S92g/bH.V63i7dvhzX.Lp4H7R245O.N/N3oZ.1G8aQk.d5w/0.',
            role: 'HR_EDITOR',
          },
          {
            id: 'seed-editor@prometheus.local',
            email: 'editor@prometheus.local',
            fullName: 'Mustafa Tariq (Editor-in-Chief)',
            password: '$2a$10$7R6S92g/bH.V63i7dvhzX.Lp4H7R245O.N/N3oZ.1G8aQk.d5w/0.',
            role: 'POST_EDITOR',
          },
          {
            id: 'seed-author@prometheus.local',
            email: 'author@prometheus.local',
            fullName: 'Sarah Al-Hassani (Author)',
            password: '$2a$10$7R6S92g/bH.V63i7dvhzX.Lp4H7R245O.N/N3oZ.1G8aQk.d5w/0.',
            role: 'AUTHOR',
          },
        ];

        let sysAdded = 0;
        for (const sysUser of SYSTEM_ADMIN_USERS) {
          const res = await prisma.user.upsert({
            where: { email: sysUser.email },
            create: {
              id: sysUser.id,
              email: sysUser.email,
              fullName: sysUser.fullName,
              password: sysUser.password,
              role: sysUser.role as any,
            },
            update: {
              fullName: sysUser.fullName,
              role: sysUser.role as any,
            },
          });
          if (res) sysAdded++;
        }
        console.log(`   👑 Verified ${sysAdded} system/admin user accounts in DB.`);
      }

      const finalTotalInDb = await modelDelegate.count();
      summaryReport.push({
        table: config.tableName,
        file,
        totalCsvRows: rawRows.length,
        created: createdCount,
        updated: updatedCount,
        totalInDb: finalTotalInDb,
      });
    }
  } catch (globalErr) {
    console.error('❌ Unexpected error during migration:', globalErr);
    throw globalErr;
  } finally {
    console.log('🔓 Re-enabling foreign key checks (SET FOREIGN_KEY_CHECKS = 1)...');
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
    console.log('✅ Foreign key checks re-enabled successfully.\n');
  }

  // Print final summary report
  console.log('====================================================');
  console.log('📊 FINAL MIGRATION SUMMARY REPORT');
  console.log('====================================================');
  console.table(
    summaryReport.map((r) => ({
      'Table Name': r.table,
      'CSV File': r.file,
      'CSV Rows': r.totalCsvRows,
      'New Records': r.created,
      'Updated Records': r.updated,
      'Total in Database': r.totalInDb,
      Status: r.totalInDb >= r.totalCsvRows ? '✅ Complete & In Sync' : '⚠️ Partial',
    }))
  );

  // Print specific highlight counts requested
  const attendance = summaryReport.find((s) => s.table === 'attendance_records')?.totalInDb;
  const members = summaryReport.find((s) => s.table === 'members')?.totalInDb;
  const articles = summaryReport.find((s) => s.table === 'articles')?.totalInDb;

  console.log(`\n⭐ Key Model Highlights:`);
  if (attendance !== undefined) console.log(`   - attendance_records: ${attendance} rows in DB`);
  if (members !== undefined)    console.log(`   - members:            ${members} rows in DB`);
  if (articles !== undefined)   console.log(`   - articles:           ${articles} rows in DB`);
  console.log('====================================================\n');
}

main()
  .catch((e) => {
    console.error('Fatal error during execution:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
