export function sqliteBinding(db) {
  const prepare = (sql, params = []) => {
    const stmt = db.prepare(sql);
    return {
      bind: (...args) => prepare(sql, args),
      first: async () => stmt.get(...params),
      all: async () => ({ results: stmt.all(...params) }),
      run: async () => stmt.run(...params),
    };
  };
  return {
    prepare,
    async batch(statements) {
      db.exec('BEGIN');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
