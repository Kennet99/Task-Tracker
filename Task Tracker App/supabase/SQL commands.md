### Refresh the cache

```sql
NOTIFY pgrst, 'reload schema';
```

### Refresh the types and schema

```
npx supabase gen types typescript --remote="thpdcyxvnjgicyrkxamu" --schema public > database.types.ts
```

### List all policies for all tables

```sql
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
```
