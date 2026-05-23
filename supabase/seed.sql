-- AdaptiLearn — Supabase Seed SQL
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS courses (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title       text NOT NULL,
    description text,
    created_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chapters (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id   uuid REFERENCES courses(id) ON DELETE CASCADE,
    title       text NOT NULL,
    order_index integer NOT NULL,
    created_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subtopics (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    chapter_id  uuid REFERENCES chapters(id) ON DELETE CASCADE,
    title       text NOT NULL,
    content_md  text NOT NULL,
    order_index integer NOT NULL
);

CREATE TABLE IF NOT EXISTS questions (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    subtopic_id    uuid REFERENCES subtopics(id) ON DELETE CASCADE,
    chapter_id     uuid REFERENCES chapters(id) ON DELETE CASCADE,
    question_text  text NOT NULL,
    option_a       text NOT NULL,
    option_b       text NOT NULL,
    option_c       text NOT NULL,
    option_d       text NOT NULL,
    correct_option text NOT NULL,
    explanation    text
);

CREATE TABLE IF NOT EXISTS progress (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         text NOT NULL,
    chapter_id      uuid REFERENCES chapters(id),
    is_completed    boolean DEFAULT false,
    is_locked       boolean DEFAULT true,
    quiz_score      integer,
    attempts        integer DEFAULT 0,
    remedial_passed boolean DEFAULT false,
    updated_at      timestamptz DEFAULT now(),
    UNIQUE(user_id, chapter_id)
);

-- Course
INSERT INTO courses (id, title, description) VALUES (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'SQL Database Joins',
    'Master the art of combining data from multiple tables using SQL JOIN operations. Covers Inner Join, Left Join, Right Join, Full Outer Join, and Cross Join with practical examples and quizzes.'
);

-- Chapters
INSERT INTO chapters (id, course_id, title, order_index) VALUES
    ('c0000001-0000-0000-0000-000000000001', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Inner Join', 1),
    ('c0000002-0000-0000-0000-000000000002', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Left Join', 2),
    ('c0000003-0000-0000-0000-000000000003', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Right Join', 3),
    ('c0000004-0000-0000-0000-000000000004', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Full Outer Join', 4),
    ('c0000005-0000-0000-0000-000000000005', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Cross Join', 5);

-- Subtopic: Inner Join
INSERT INTO subtopics (id, chapter_id, title, content_md, order_index) VALUES
('50000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'Understanding Inner Join',
'# Inner Join — Combining Matching Rows

An **Inner Join** is the most common type of SQL join. It returns only the rows where there is a **match in both tables** based on the join condition. If a row in either table does not have a corresponding match, it is excluded from the result set entirely.

## How It Works

Think of an Inner Join as a Venn diagram where you only get the **intersection** — the data that exists in both circles. The database engine compares every row in the first table against every row in the second table, and only keeps the pairs that satisfy the join condition.

## Syntax

```sql
SELECT columns
FROM table_a
INNER JOIN table_b
ON table_a.column_name = table_b.column_name;
```

The `ON` clause specifies the condition that determines which rows are matched. Typically, this involves comparing a **foreign key** in one table to a **primary key** in the other.

## Practical Example

Consider two tables: `employees` and `departments`.

```sql
SELECT e.name, d.dept_name
FROM employees e
INNER JOIN departments d ON e.dept_id = d.id;
```

Only employees who have a valid `dept_id` matching a department will appear. Charlie (NULL dept_id) is excluded, and Finance (no matching employee) is excluded.

## Key Takeaways

- Inner Join returns **only matching rows** from both tables.
- Rows without a match in the other table are **discarded**.
- It is the **default join type** — writing `JOIN` without a prefix defaults to `INNER JOIN`.
- Performance tip: always ensure the join columns are **indexed** for large datasets.
- NULL is never equal to NULL — rows with NULL join keys are always excluded.', 1);

-- Subtopic: Left Join
INSERT INTO subtopics (id, chapter_id, title, content_md, order_index) VALUES
('50000002-0000-0000-0000-000000000002', 'c0000002-0000-0000-0000-000000000002', 'Understanding Left Join',
'# Left Join — Keep All Rows from the Left Table

A **Left Join** (also called Left Outer Join) returns **all rows from the left table** and the matched rows from the right table. If there is no match in the right table, the result will contain **NULL values** for the right table''s columns.

## How It Works

Imagine you have a list of all your employees, and you want to see which department each belongs to. Even if some employees have no department, you still want them in the result. A Left Join guarantees every row from the left table appears.

## Syntax

```sql
SELECT columns
FROM table_a
LEFT JOIN table_b
ON table_a.column_name = table_b.column_name;
```

## Anti-Join Pattern

A powerful pattern for finding rows that do NOT have a match:

```sql
SELECT e.name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
WHERE d.id IS NULL;
```

This returns only employees **without a department**.

## Key Takeaways

- Left Join preserves **all rows from the left table**, filling NULLs where the right table has no match.
- Useful for **optional relationships** where you want to retain all primary records.
- The anti-join pattern (`WHERE right_table.key IS NULL`) finds orphaned records.
- Order of tables matters — swapping left and right changes behavior completely.
- Performance: Left Joins may be slightly slower than Inner Joins on large datasets.', 1);

-- Subtopic: Right Join
INSERT INTO subtopics (id, chapter_id, title, content_md, order_index) VALUES
('50000003-0000-0000-0000-000000000003', 'c0000003-0000-0000-0000-000000000003', 'Understanding Right Join',
'# Right Join — Keep All Rows from the Right Table

A **Right Join** (also called Right Outer Join) is the mirror image of a Left Join. It returns **all rows from the right table** and the matched rows from the left table. If there is no match in the left table, the result contains **NULL values** for the left table''s columns.

## How It Works

While a Left Join preserves all rows from the first table, a Right Join preserves all rows from the second table. Any Right Join can be rewritten as a Left Join by simply swapping the table order.

## Syntax

```sql
SELECT columns
FROM table_a
RIGHT JOIN table_b
ON table_a.column_name = table_b.column_name;
```

## Right Join vs Left Join Equivalence

These two queries produce **identical results**:

```sql
-- Right Join
SELECT e.name, d.dept_name FROM employees e RIGHT JOIN departments d ON e.dept_id = d.id;

-- Equivalent Left Join (tables swapped)
SELECT e.name, d.dept_name FROM departments d LEFT JOIN employees e ON e.dept_id = d.id;
```

## Key Takeaways

- Right Join preserves **all rows from the right table**, filling NULLs for unmatched left columns.
- It is the **logical mirror** of a Left Join.
- Less commonly used because developers prefer Left Joins for readability.
- Same anti-join pattern applies: `WHERE left_table.key IS NULL` finds unmatched right-side rows.', 1);

-- Subtopic: Full Outer Join
INSERT INTO subtopics (id, chapter_id, title, content_md, order_index) VALUES
('50000004-0000-0000-0000-000000000004', 'c0000004-0000-0000-0000-000000000004', 'Understanding Full Outer Join',
'# Full Outer Join — Keep All Rows from Both Tables

A **Full Outer Join** returns **all rows from both tables**, matching them where possible and filling in **NULL values** where there is no match on either side. It is essentially the **union** of a Left Join and a Right Join.

## How It Works

In a Venn diagram, a Full Outer Join gives you **everything** — the intersection plus left-only and right-only rows. No data is discarded.

## Syntax

```sql
SELECT columns
FROM table_a
FULL OUTER JOIN table_b
ON table_a.column_name = table_b.column_name;
```

## Finding Unmatched Rows

```sql
SELECT e.name, d.dept_name
FROM employees e
FULL OUTER JOIN departments d ON e.dept_id = d.id
WHERE e.id IS NULL OR d.id IS NULL;
```

This returns only the **orphaned rows** from both sides.

## Database Support

PostgreSQL and SQL Server support Full Outer Joins natively. MySQL does NOT — you must emulate with UNION of LEFT and RIGHT joins.

## Key Takeaways

- Full Outer Join returns **all rows from both tables** with NULLs where there is no match.
- Ideal for **data auditing and reconciliation** tasks.
- Not supported in all databases — check compatibility.
- Can produce large result sets — use with caution on big tables.', 1);

-- Subtopic: Cross Join
INSERT INTO subtopics (id, chapter_id, title, content_md, order_index) VALUES
('50000005-0000-0000-0000-000000000005', 'c0000005-0000-0000-0000-000000000005', 'Understanding Cross Join',
'# Cross Join — The Cartesian Product

A **Cross Join** returns the **Cartesian product** of two tables — every possible combination of rows. If the left table has **m** rows and the right table has **n** rows, the result contains **m × n** rows. No `ON` clause is used.

## Syntax

```sql
SELECT columns FROM table_a CROSS JOIN table_b;
-- OR
SELECT columns FROM table_a, table_b;
```

## Example

With sizes (Small, Medium, Large) and colors (Red, Blue): Cross Join produces 3 × 2 = 6 rows with every size-color combination.

## Real-World Use Cases

1. **Generating combinations** — product variants (size × color × material).
2. **Calendar generation** — dates crossed with time slots.
3. **Test data generation** — comprehensive test matrices.
4. **Reporting** — ensuring every category appears even without data.

## Performance Warning

Cross Joins grow fast: 1,000 × 1,000 = 1,000,000 rows. Always verify row counts before running on production.

## Key Takeaways

- Cross Join produces the **Cartesian product** — all possible row combinations.
- **No ON clause** is used.
- Result size is **m × n** — be extremely careful with large tables.
- An accidental Cross Join (forgetting ON clause) is a common performance bug.', 1);

-- Questions: Chapter 1 - Inner Join
INSERT INTO questions (id, subtopic_id, chapter_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
('90000001-0000-0000-0000-000000000001', '50000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001',
 'What does an Inner Join return?', 'All rows from both tables', 'Only rows that have matching values in both tables', 'All rows from the left table', 'All rows from the right table', 'b', 'An Inner Join returns only rows where the join condition is satisfied in both tables.'),
('90000002-0000-0000-0000-000000000002', '50000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001',
 'What happens if you write JOIN without specifying INNER, LEFT, or RIGHT?', 'It defaults to a Cross Join', 'It defaults to a Left Join', 'It defaults to an Inner Join', 'It throws a syntax error', 'c', 'Writing just JOIN is equivalent to INNER JOIN.'),
('90000003-0000-0000-0000-000000000003', '50000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001',
 'In an Inner Join, if a row has a NULL foreign key, what happens?', 'It matches every row', 'It is included with NULLs', 'It is excluded from the result', 'It causes an error', 'c', 'NULL is never equal to any value, so rows with NULL join keys are excluded.');

-- Questions: Chapter 2 - Left Join
INSERT INTO questions (id, subtopic_id, chapter_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
('90000004-0000-0000-0000-000000000004', '50000002-0000-0000-0000-000000000002', 'c0000002-0000-0000-0000-000000000002',
 'A Left Join preserves all rows from which table?', 'The right table', 'Both tables', 'The left (first) table', 'Neither — only matches', 'c', 'A Left Join returns all rows from the left table, filling NULLs for unmatched right columns.'),
('90000005-0000-0000-0000-000000000005', '50000002-0000-0000-0000-000000000002', 'c0000002-0000-0000-0000-000000000002',
 'How do you find rows with NO match using a Left Join?', 'Use INNER JOIN with WHERE', 'Use LEFT JOIN and WHERE right_table.key IS NULL', 'Use CROSS JOIN', 'Use RIGHT JOIN', 'b', 'The anti-join pattern uses LEFT JOIN + WHERE right key IS NULL.'),
('90000006-0000-0000-0000-000000000006', '50000002-0000-0000-0000-000000000002', 'c0000002-0000-0000-0000-000000000002',
 'LEFT JOIN returns 100 rows, INNER JOIN returns 85. How many left rows lack a match?', '100', '85', '15', 'Cannot determine', 'c', 'The difference (100 - 85 = 15) represents left table rows without a right table match.');

-- Questions: Chapter 3 - Right Join
INSERT INTO questions (id, subtopic_id, chapter_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
('90000007-0000-0000-0000-000000000007', '50000003-0000-0000-0000-000000000003', 'c0000003-0000-0000-0000-000000000003',
 'A Right Join is logically equivalent to:', 'A Left Join with tables swapped', 'An Inner Join', 'A Full Outer Join', 'A Cross Join', 'a', 'RIGHT JOIN on A,B = LEFT JOIN on B,A.'),
('90000008-0000-0000-0000-000000000008', '50000003-0000-0000-0000-000000000003', 'c0000003-0000-0000-0000-000000000003',
 'Why are Right Joins less commonly used?', 'They are slower', 'Not supported by databases', 'Developers prefer Left Joins for readability', 'They cannot use ON clause', 'c', 'Any Right Join can be rewritten as a Left Join. Developers prefer the latter.'),
('90000009-0000-0000-0000-000000000009', '50000003-0000-0000-0000-000000000003', 'c0000003-0000-0000-0000-000000000003',
 'In a Right Join, what fills unmatched left columns?', 'Empty strings', 'Zeros', 'NULL values', 'Query fails', 'c', 'Unmatched left columns are filled with NULL.');

-- Questions: Chapter 4 - Full Outer Join
INSERT INTO questions (id, subtopic_id, chapter_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
('90000010-0000-0000-0000-000000000010', '50000004-0000-0000-0000-000000000004', 'c0000004-0000-0000-0000-000000000004',
 'A Full Outer Join is best described as:', 'The intersection of two tables', 'The union of a Left and Right Join', 'The Cartesian product', 'A filtered Inner Join', 'b', 'Full Outer Join = Left Join UNION Right Join.'),
('90000011-0000-0000-0000-000000000011', '50000004-0000-0000-0000-000000000004', 'c0000004-0000-0000-0000-000000000004',
 'Which database does NOT natively support FULL OUTER JOIN?', 'PostgreSQL', 'SQL Server', 'MySQL', 'Oracle', 'c', 'MySQL requires emulation with UNION of LEFT and RIGHT joins.'),
('90000012-0000-0000-0000-000000000012', '50000004-0000-0000-0000-000000000004', 'c0000004-0000-0000-0000-000000000004',
 'How to find ALL unmatched rows with Full Outer Join?', 'WHERE left.key IS NULL OR right.key IS NULL', 'WHERE left.key = right.key', 'WHERE keys ARE NOT NULL', 'Cannot be done', 'a', 'Filter on IS NULL from either side to isolate orphaned rows.');

-- Questions: Chapter 5 - Cross Join
INSERT INTO questions (id, subtopic_id, chapter_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
('90000013-0000-0000-0000-000000000013', '50000005-0000-0000-0000-000000000005', 'c0000005-0000-0000-0000-000000000005',
 'Table A has 5 rows, table B has 4. How many rows does Cross Join produce?', '5', '9', '20', '4', 'c', 'Cross Join = Cartesian product: 5 × 4 = 20.'),
('90000014-0000-0000-0000-000000000014', '50000005-0000-0000-0000-000000000005', 'c0000005-0000-0000-0000-000000000005',
 'What clause is NOT used in a Cross Join?', 'SELECT', 'FROM', 'ON', 'WHERE', 'c', 'Cross Join has no ON clause — every row pairs unconditionally.'),
('90000015-0000-0000-0000-000000000015', '50000005-0000-0000-0000-000000000005', 'c0000005-0000-0000-0000-000000000005',
 'Which is a legitimate use case for Cross Join?', 'Replacing Inner Join for performance', 'Generating all size-color combinations', 'Finding unmatched rows', 'Deleting duplicates', 'b', 'Cross Joins generate all combinations — perfect for product variant matrices.');

-- Default progress: Chapter 1 unlocked
INSERT INTO progress (user_id, chapter_id, is_completed, is_locked) VALUES
    ('demo-user-001', 'c0000001-0000-0000-0000-000000000001', false, false),
    ('demo-user-001', 'c0000002-0000-0000-0000-000000000002', false, true),
    ('demo-user-001', 'c0000003-0000-0000-0000-000000000003', false, true),
    ('demo-user-001', 'c0000004-0000-0000-0000-000000000004', false, true),
    ('demo-user-001', 'c0000005-0000-0000-0000-000000000005', false, true);
