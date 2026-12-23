import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'src/lib/data-studio-db.json');

export interface StagedAction {
  operation: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'CREATE_TABLE' | 'CREATE_DATABASE' | 'CREATE_PROJECT';
  table: string;
  description: string;
  payload?: any;
  where?: any;
}

export interface UndoRecord {
  id: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE' | 'CREATE_TABLE' | 'CREATE_DATABASE' | 'CREATE_PROJECT';
  table: string;
  project?: string;
  database?: string;
  insertedId?: string; // For INSERT undo
  deletedRows?: any[]; // For DELETE undo
  updatedRows?: { id: string; oldState: any }[]; // For UPDATE undo
  createdTableName?: string; // For CREATE_TABLE undo
  createdDatabaseName?: string; // For CREATE_DATABASE undo
  createdProjectName?: string; // For CREATE_PROJECT undo
}

function readDb(): any {
  if (!fs.existsSync(dbPath)) {
    throw new Error('Database file does not exist');
  }
  const raw = fs.readFileSync(dbPath, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data: any) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

function matches(row: any, where: any): boolean {
  if (!where || Object.keys(where).length === 0) return true;
  return Object.entries(where).every(([key, value]) => {
    if (value === undefined || value === null) return true;
    const rowVal = row[key];

    if (typeof value === 'object' && value !== null) {
      const valObj = value as Record<string, any>;
      if ('gt' in valObj) return Number(rowVal) > Number(valObj.gt);
      if ('gte' in valObj) return Number(rowVal) >= Number(valObj.gte);
      if ('lt' in valObj) return Number(rowVal) < Number(valObj.lt);
      if ('lte' in valObj) return Number(rowVal) <= Number(valObj.lte);
    }

    return String(rowVal).toLowerCase() === String(value).toLowerCase();
  });
}

// Metadata getters
export function getActiveState(): { project: string; database: string } {
  const db = readDb();
  return {
    project: db.activeProject || 'DesAI Hub',
    database: db.activeDatabase || 'prod-db'
  };
}

export function setActiveState(project: string, database: string) {
  const db = readDb();
  if (db.projects[project]) {
    db.activeProject = project;
    if (db.projects[project].databases[database]) {
      db.activeDatabase = database;
    } else {
      const dbNames = Object.keys(db.projects[project].databases);
      db.activeDatabase = dbNames[0] || 'main';
    }
    writeDb(db);
  }
}

export function getProjects(): string[] {
  const db = readDb();
  return Object.keys(db.projects || {});
}

export function getDatabases(project: string): string[] {
  const db = readDb();
  const proj = db.projects[project];
  return proj ? Object.keys(proj.databases || {}) : [];
}

export function getTables(project: string, database: string): string[] {
  const db = readDb();
  const proj = db.projects[project];
  if (!proj) return [];
  const dbase = proj.databases[database];
  return dbase ? Object.keys(dbase.tables || {}) : [];
}

export function getTableData(table: string): any[] {
  const db = readDb();
  const activeProject = db.activeProject || 'DesAI Hub';
  const activeDatabase = db.activeDatabase || 'prod-db';
  
  const proj = db.projects[activeProject];
  if (!proj) return [];
  const dbase = proj.databases[activeDatabase];
  if (!dbase) return [];
  return dbase.tables[table] || [];
}

export function executeQuery(action: StagedAction): { success: boolean; data?: any; message?: string } {
  const db = readDb();
  const { operation, table, payload, where } = action;
  
  const activeProject = db.activeProject || 'DesAI Hub';
  const activeDatabase = db.activeDatabase || 'prod-db';

  if (operation === 'CREATE_PROJECT') {
    const name = payload?.name || table;
    if (!name) return { success: false, message: 'Project name is required.' };
    if (db.projects[name]) {
      db.activeProject = name;
      writeDb(db);
      return { success: true, message: `Project '${name}' already exists. Switched active project.` };
    }
    db.projects[name] = {
      databases: {
        'prod-db': { tables: {} }
      }
    };
    db.activeProject = name;
    db.activeDatabase = 'prod-db';
    
    db.undoLog.push({
      id: 'undo-' + Math.random().toString(36).substring(2, 7),
      operation: 'CREATE_PROJECT',
      table: '',
      createdProjectName: name
    });
    
    writeDb(db);
    return { success: true, message: `Successfully created project '${name}'.` };
  }

  if (operation === 'CREATE_DATABASE') {
    const name = payload?.name || table;
    if (!name) return { success: false, message: 'Database name is required.' };
    const proj = db.projects[activeProject];
    if (!proj) return { success: false, message: `Active project '${activeProject}' not found.` };
    
    if (proj.databases[name]) {
      db.activeDatabase = name;
      writeDb(db);
      return { success: true, message: `Database '${name}' already exists. Switched active database.` };
    }
    
    proj.databases[name] = { tables: {} };
    db.activeDatabase = name;
    
    db.undoLog.push({
      id: 'undo-' + Math.random().toString(36).substring(2, 7),
      operation: 'CREATE_DATABASE',
      table: '',
      project: activeProject,
      createdDatabaseName: name
    });
    
    writeDb(db);
    return { success: true, message: `Successfully created database '${name}' in project '${activeProject}'.` };
  }

  // Schema operations: CREATE_TABLE
  if (operation === 'CREATE_TABLE') {
    const proj = db.projects[activeProject];
    if (!proj) return { success: false, message: `Active project '${activeProject}' not found.` };
    const dbase = proj.databases[activeDatabase];
    if (!dbase) return { success: false, message: `Active database '${activeDatabase}' not found.` };

    if (dbase.tables[table]) {
      return { success: true, message: `Table '${table}' already exists.` };
    }

    // Initialize with empty array
    dbase.tables[table] = [];
    
    // Seed one row if custom schema columns are provided to set column keys
    if (payload && payload.columns && payload.columns.length > 0) {
      const emptyRow: any = { id: table.substring(0,1) + '-seed' };
      payload.columns.forEach((col: string) => {
        if (col !== 'id') {
          emptyRow[col] = '';
        }
      });
      // Add a seed row to preserve columns visual preview
      dbase.tables[table].push(emptyRow);
    }

    db.undoLog.push({
      id: 'undo-' + Math.random().toString(36).substring(2, 7),
      operation: 'CREATE_TABLE',
      table,
      project: activeProject,
      database: activeDatabase,
      createdTableName: table
    });

    writeDb(db);
    return { success: true, message: `Successfully created table '${table}' in database '${activeDatabase}'.` };
  }

  // Relational data queries
  const proj = db.projects[activeProject];
  if (!proj) return { success: false, message: `Active project '${activeProject}' not found.` };
  const dbase = proj.databases[activeDatabase];
  if (!dbase) return { success: false, message: `Active database '${activeDatabase}' not found.` };

  if (!dbase.tables[table]) {
    return { success: false, message: `Table '${table}' not found in active database.` };
  }

  const tableData = dbase.tables[table] as any[];

  switch (operation) {
    case 'SELECT': {
      const results = tableData.filter(row => matches(row, where));
      return { success: true, data: results };
    }

    case 'INSERT': {
      const prefix = table.substring(0, 1) + '-';
      const id = prefix + Math.random().toString(36).substring(2, 7);
      const newRow = { id, ...payload };
      
      // If there was only a seed dummy row, remove it first
      const cleanedData = tableData.filter(row => !row.id.endsWith('-seed'));
      cleanedData.push(newRow);
      dbase.tables[table] = cleanedData;

      // Record Undo
      const undoRecord: UndoRecord = {
        id: 'undo-' + Math.random().toString(36).substring(2, 7),
        operation: 'INSERT',
        table,
        project: activeProject,
        database: activeDatabase,
        insertedId: id
      };
      db.undoLog.push(undoRecord);

      writeDb(db);
      return { success: true, data: [newRow], message: `Successfully inserted 1 row into ${table}.` };
    }

    case 'UPDATE': {
      const updatedRows: { id: string; oldState: any }[] = [];
      const updatedData = tableData.map(row => {
        if (matches(row, where)) {
          updatedRows.push({ id: row.id, oldState: { ...row } });
          return { ...row, ...payload };
        }
        return row;
      });

      if (updatedRows.length === 0) {
        return { success: true, data: [], message: `No rows in ${table} matched update criteria.` };
      }

      dbase.tables[table] = updatedData;

      // Record Undo
      const undoRecord: UndoRecord = {
        id: 'undo-' + Math.random().toString(36).substring(2, 7),
        operation: 'UPDATE',
        table,
        project: activeProject,
        database: activeDatabase,
        updatedRows
      };
      db.undoLog.push(undoRecord);

      writeDb(db);
      return {
        success: true,
        data: updatedData.filter(row => updatedRows.some(ur => ur.id === row.id)),
        message: `Successfully updated ${updatedRows.length} row(s) in ${table}.`
      };
    }

    case 'DELETE': {
      const deletedRows = tableData.filter(row => matches(row, where));
      if (deletedRows.length === 0) {
        return { success: true, data: [], message: `No rows in ${table} matched delete criteria.` };
      }

      dbase.tables[table] = tableData.filter(row => !matches(row, where));

      // Record Undo
      const undoRecord: UndoRecord = {
        id: 'undo-' + Math.random().toString(36).substring(2, 7),
        operation: 'DELETE',
        table,
        project: activeProject,
        database: activeDatabase,
        deletedRows
      };
      db.undoLog.push(undoRecord);

      writeDb(db);
      return { success: true, data: deletedRows, message: `Successfully deleted ${deletedRows.length} row(s) from ${table}.` };
    }

    default:
      return { success: false, message: `Invalid operation: ${operation}` };
  }
}

export function executeUndo(): { success: boolean; message: string } {
  const db = readDb();
  if (!db.undoLog || db.undoLog.length === 0) {
    return { success: false, message: 'No actions to undo.' };
  }

  const lastAction = db.undoLog.pop() as UndoRecord;
  const { operation, table, project, database } = lastAction;

  switch (operation) {
    case 'CREATE_PROJECT': {
      const name = lastAction.createdProjectName;
      if (name && db.projects[name]) {
        delete db.projects[name];
        db.activeProject = Object.keys(db.projects)[0] || 'DesAI Hub';
      }
      break;
    }

    case 'CREATE_DATABASE': {
      const name = lastAction.createdDatabaseName;
      const proj = project ? db.projects[project] : null;
      if (name && proj && proj.databases[name]) {
        delete proj.databases[name];
        db.activeDatabase = Object.keys(proj.databases)[0] || 'prod-db';
      }
      break;
    }

    case 'CREATE_TABLE': {
      const name = lastAction.createdTableName;
      const proj = project ? db.projects[project] : null;
      const dbase = (proj && database) ? proj.databases[database] : null;
      if (name && dbase && dbase.tables[name]) {
        delete dbase.tables[name];
      }
      break;
    }

    case 'INSERT': {
      const idToDelete = lastAction.insertedId;
      if (project && database && db.projects[project]?.databases[database]) {
        const tables = db.projects[project].databases[database].tables;
        tables[table] = (tables[table] as any[]).filter(row => row.id !== idToDelete);
      }
      break;
    }

    case 'DELETE': {
      if (project && database && db.projects[project]?.databases[database]) {
        const tables = db.projects[project].databases[database].tables;
        tables[table] = [...(tables[table] as any[]), ...(lastAction.deletedRows || [])];
      }
      break;
    }

    case 'UPDATE': {
      const updates = lastAction.updatedRows || [];
      if (project && database && db.projects[project]?.databases[database]) {
        const tables = db.projects[project].databases[database].tables;
        tables[table] = (tables[table] as any[]).map(row => {
          const matchingUpdate = updates.find(u => u.id === row.id);
          if (matchingUpdate) {
            return matchingUpdate.oldState;
          }
          return row;
        });
      }
      break;
    }
  }

  writeDb(db);
  return { success: true, message: `Successfully undid last ${operation} operation.` };
}
