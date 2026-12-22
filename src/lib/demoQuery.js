// The same small query interface is used by the demo server and browser.
export function createDemoQuery(table, execute) {
  const query = { table, action: 'select', filters: [], columns: '*' };
  const builder = {
    select(columns = '*') { query.columns = columns; return builder; },
    eq(column, value) { query.filters.push({ column, value, op: 'eq' }); return builder; },
    neq(column, value) { query.filters.push({ column, value, op: 'neq' }); return builder; },
    order(column, options = {}) { query.order = { column, ascending: options.ascending !== false }; return builder; },
    limit(count) { query.limit = count; return builder; },
    single() { query.single = 'required'; return builder; },
    maybeSingle() { query.single = 'optional'; return builder; },
    insert(values) { query.action = 'insert'; query.values = values; return builder; },
    update(values) { query.action = 'update'; query.values = values; return builder; },
    delete() { query.action = 'delete'; return builder; },
    then(resolve, reject) { return Promise.resolve().then(() => execute(query)).then(resolve, reject); },
  };
  return builder;
}
