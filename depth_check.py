from pathlib import Path
text = Path('src/App.jsx').read_text(encoding='utf-8')
line = 1
col = 0
brace_depth = 0
paren_depth = 0
bracket_depth = 0
in_single = False
in_double = False
in_template = False
escape = False
in_line_comment = False
in_block_comment = False
for ch in text:
    if ch == '\n':
        line += 1
        col = 0
        in_line_comment = False
        escape = False
        continue
    col += 1
    if in_line_comment:
        continue
    if in_block_comment:
        if ch == '*' and text[col] == '/':
            in_block_comment = False
        continue
    if escape:
        escape = False
        continue
    if ch == '\\':
        escape = True
        continue
    if in_single:
        if ch == "'":
            in_single = False
        continue
    if in_double:
        if ch == '"':
            in_double = False
        continue
    if in_template:
        if ch == '`':
            in_template = False
            continue
        if ch == '$':
            pass
        if ch == '{':
            brace_depth += 1
            continue
        if ch == '}':
            brace_depth -= 1
            continue
        continue
    if ch == "'":
        in_single = True
        continue
    if ch == '"':
        in_double = True
        continue
    if ch == '`':
        in_template = True
        continue
    if ch == '/' and text[col] == '/':
        in_line_comment = True
        continue
    if ch == '/' and text[col] == '*':
        in_block_comment = True
        continue
    if ch == '{':
        brace_depth += 1
    elif ch == '}':
        brace_depth -= 1
    elif ch == '(':
        paren_depth += 1
    elif ch == ')':
        paren_depth -= 1
    elif ch == '[':
        bracket_depth += 1
    elif ch == ']':
        bracket_depth -= 1
    # Print around export line
    if line == 2227 and col == 1:
        print('at export, depths', brace_depth, paren_depth, bracket_depth)

print('final depths', brace_depth, paren_depth, bracket_depth)
