import { NextRequest, NextResponse } from 'next/server';
import { ai, flashModel, stitchApiKey } from '@/ai/genkit';
import { z } from 'genkit';
import { 
  executeQuery, 
  executeUndo, 
  getTableData, 
  getActiveState, 
  setActiveState, 
  getProjects, 
  getDatabases, 
  getTables, 
  StagedAction 
} from '@/lib/data-studio-db-engine';

const BLOCKED_PATTERNS = /\b(drop|truncate|alter|grant|revoke|union|select\s+pg_|select\s+version|script|delete\s+from|insert\s+into)\b/i;

function sanitizeInput(text: string): string | null {
  if (BLOCKED_PATTERNS.test(text)) {
    return 'Security Block: Command contains forbidden system terms or potential SQL injections.';
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, prompt, table, project, database, stagedAction } = body;

    // Action: fetch active configuration details
    if (action === 'fetchMeta') {
      const active = getActiveState();
      const projectsList = getProjects();
      const databasesList = getDatabases(active.project);
      const tablesList = getTables(active.project, active.database);
      
      return NextResponse.json({
        success: true,
        activeProject: active.project,
        activeDatabase: active.database,
        projects: projectsList,
        databases: databasesList,
        tables: tablesList,
        stitchConfigured: !!stitchApiKey
      });
    }

    // Action: switch active project/database
    if (action === 'switchState') {
      if (!project || !database) {
        return NextResponse.json({ success: false, message: 'Project and Database are required to switch state.' }, { status: 400 });
      }
      setActiveState(project, database);
      const tablesList = getTables(project, database);
      return NextResponse.json({ success: true, tables: tablesList });
    }

    // Action: execute a confirmed staged mutation or schema change
    if (action === 'execute') {
      if (!stagedAction) {
        return NextResponse.json({ success: false, message: 'No staged action provided.' }, { status: 400 });
      }
      
      const res = executeQuery(stagedAction);
      const updatedTable = stagedAction.operation === 'CREATE_TABLE' || stagedAction.operation === 'CREATE_DATABASE' || stagedAction.operation === 'CREATE_PROJECT' 
        ? [] 
        : getTableData(stagedAction.table);
      
      const active = getActiveState();
      const tablesList = getTables(active.project, active.database);

      return NextResponse.json({ 
        success: res.success, 
        message: res.message, 
        data: updatedTable,
        tables: tablesList
      });
    }

    // Action: undo last action
    if (action === 'undo') {
      const res = executeUndo();
      const active = getActiveState();
      const tablesList = getTables(active.project, active.database);
      return NextResponse.json({ 
        success: res.success, 
        message: res.message,
        tables: tablesList
      });
    }

    // Action: fetch active data for a table directly
    if (action === 'fetchTable') {
      if (!table) {
        return NextResponse.json({ success: false, message: 'Table name is required.' }, { status: 400 });
      }
      const data = getTableData(table);
      return NextResponse.json({ success: true, data });
    }

    // Default Action: interpret natural language prompt
    if (!prompt) {
      return NextResponse.json({ success: false, message: 'Prompt is required.' }, { status: 400 });
    }

    // Sanitization check
    const sanitizationError = sanitizeInput(prompt);
    if (sanitizationError) {
      return NextResponse.json({ success: false, message: sanitizationError }, { status: 403 });
    }

    const activeState = getActiveState();
    const availableTables = getTables(activeState.project, activeState.database);

    // LLM compilation pass using Genkit
    const response = await ai.generate({
      model: flashModel,
      system: `You are the DesAI Natural Language to DB CRUD Query Compiler.
      You map natural language statements into precise JSON database operations.
      
      Current environment context:
      - Active Project: "${activeState.project}"
      - Active Database: "${activeState.database}"
      - Available Tables in active database: ${JSON.stringify(availableTables)}
      
      Stitch Config status: ${stitchApiKey ? 'Loaded' : 'Default'}.
      
      Schema Rules:
      1. SELECT: query rows. Construct the 'where' matching object.
      2. INSERT: insert row. Construct the 'payload' object containing data fields.
      3. UPDATE: update row. Construct 'payload' for updates and 'where' to filter target rows.
      4. DELETE: delete row. Construct 'where' to filter target rows.
      5. CREATE_PROJECT: create a new project. Set 'table' to the project name. Set 'payload' to { "name": "project_name" }.
      6. CREATE_DATABASE: create a new database. Set 'table' to the database name. Set 'payload' to { "name": "database_name" }.
      7. CREATE_TABLE: create a new table. Set 'table' to the table name. Set 'payload' to { "columns": ["field1", "field2", ...] }. If the user asks to create a table and doesn't specify columns, you MUST design a suitable, realistic set of columns yourself (e.g. blog_posts -> ['title', 'content', 'author', 'publishedAt', 'views']). Always include custom descriptive columns (excluding 'id' which is generated automatically).
      
      Ensure 'description' explains precisely what changes are staged (e.g. "Create table 'reviews' with columns rating, comment") or what query is run.`,
      prompt: `Translate this instruction: "${prompt}"`,
      output: {
        schema: z.object({
          operation: z.enum(['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE_TABLE', 'CREATE_DATABASE', 'CREATE_PROJECT']),
          table: z.string(),
          description: z.string(),
          payload: z.any().optional(),
          where: z.any().optional()
        })
      }
    });

    const parsedAction = response.output as StagedAction;
    if (!parsedAction) {
      return NextResponse.json({ success: false, message: 'Could not compile instruction into query.' }, { status: 422 });
    }

    // If it is SELECT, execute instantly and return table results
    if (parsedAction.operation === 'SELECT') {
      const res = executeQuery(parsedAction);
      return NextResponse.json({
        success: true,
        staged: false,
        operation: 'SELECT',
        table: parsedAction.table,
        description: parsedAction.description,
        data: res.data
      });
    }

    // Otherwise, return staged transaction payload for human-in-the-loop confirmation
    return NextResponse.json({
      success: true,
      staged: true,
      operation: parsedAction.operation,
      table: parsedAction.table,
      description: parsedAction.description,
      stagedAction: parsedAction
    });

  } catch (error: any) {
    console.error("Data Studio API Error:", error);
    return NextResponse.json({ success: false, message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
